/**
 * Resilient TikTok Fallback Core (Cloudflare Pages Functions)
 *
 * Used alongside the existing extraction pipeline in /api/fetch-media:
 * 1. Canonicalizes TikTok URLs and safely resolves short links (vm/vt/t) hop-by-hop.
 * 2. Fetches official TikTok oEmbed metadata and detects private/removed videos early.
 * 3. Queries an optional server-side provider (TIKTOK_PROVIDER_URL) if configured.
 * 4. If server-side extraction fails (e.g. Cloudflare shared-IP rate limits), hands off a
 *    safe `clientProvider` URL so the user's browser can fetch from its own IP, then sends
 *    back only the CDN URL fields to POST /api/tiktok/sign for allowlist validation and
 *    HMAC-signed download proxying (or /api/stream fallback if no signing secret is set).
 */

const TIKTOK_HOSTS = new Set(['tiktok.com', 'www.tiktok.com', 'm.tiktok.com']);
const SHORT_LINK_HOSTS = new Set(['vm.tiktok.com', 'vt.tiktok.com']);
const THUMBNAIL_HOST_SUFFIXES = [
  'tiktokcdn.com',
  'tiktokcdn-us.com',
  'tiktokcdn-eu.com',
  'tiktokv.com',
  'tiktokv.us',
];
const PROXYABLE_TIKTOK_SUFFIXES = [...THUMBNAIL_HOST_SUFFIXES, 'tiktok.com'];
const DEFAULT_CLIENT_PROVIDER_URL = 'https://www.tikwm.com/api/';

export const LIMITS = {
  bodyBytes: 2048,
  signBodyBytes: 8192,
  urlLength: 300,
  providerResponseBytes: 256 * 1024,
  oembedResponseBytes: 64 * 1024,
  timeoutMs: 8000,
  maxRedirects: 3,
  maxDownloads: 4,
  maxDownloadBytes: 100 * 1024 * 1024,
  tokenTtlSeconds: 600,
  rateLimitRequests: 20,
  rateLimitWindowSeconds: 60,
};

export const ERRORS = {
  method_not_allowed: [405, 'This endpoint only accepts GET and POST requests.'],
  forbidden_origin: [403, 'This request is not allowed from this origin.'],
  unsupported_media_type: [415, 'Send the request as JSON.'],
  payload_too_large: [413, 'The request is too large.'],
  invalid_request: [400, 'The request could not be read.'],
  invalid_url: [
    400,
    'Enter a public TikTok video link, such as https://www.tiktok.com/@name/video/1234567890.',
  ],
  unsupported_content: [422, 'Only single TikTok video links are supported by this fallback.'],
  video_unavailable: [
    404,
    'This video is private, removed, or not publicly available, so it cannot be processed.',
  ],
  rate_limited: [429, 'Too many requests. Please wait a minute and try again.'],
  service_unavailable: [503, 'Download processing is not available right now. Please try again later.'],
  no_downloads: [424, 'No download option is available for this video.'],
  invalid_download: [
    400,
    'This download link is invalid or has expired. Please process the video link again.',
  ],
  file_too_large: [413, 'This video file is too large to download through this tool.'],
  upstream_failed: [424, 'The download provider could not process this video. Please try again later.'],
};

export class ApiError extends Error {
  constructor(code) {
    super(ERRORS[code]?.[1] || code);
    this.code = code;
  }
}

function parseList(value) {
  return typeof value === 'string'
    ? value
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
    : [];
}

function isIpLiteral(hostname) {
  return (
    /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) ||
    hostname.includes(':') ||
    hostname.startsWith('[')
  );
}

function hostMatches(hostname, suffixes) {
  return suffixes.some((suffix) => hostname === suffix || hostname.endsWith('.' + suffix));
}

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function buildCorsHeaders(request, env, methods = 'POST, OPTIONS', extraHeaders = {}) {
  const configured = env?.ALLOWED_ORIGIN;
  const reqOrigin = request?.headers?.get?.('origin');
  const allowOrigin =
    configured && configured !== '*'
      ? configured
      : reqOrigin || '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  };
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function errorResponse(code, extraHeaders = {}) {
  const [status, message] = ERRORS[code] || ERRORS.upstream_failed;
  return jsonResponse({ ok: false, error: message, errorDetail: { code, message } }, status, extraHeaders);
}

async function readLimitedText(response, maxBytes) {
  const declared = Number(response.headers.get('content-length'));
  if (declared > maxBytes) throw new ApiError('upstream_failed');
  if (!response.body) return '';
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new ApiError('upstream_failed');
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

async function discardBody(response) {
  if (response?.body) await response.body.cancel().catch(() => {});
}

// Returns { kind: 'video', canonicalUrl } | { kind: 'short', url } or throws ApiError.
export function parseTikTokUrl(input) {
  if (typeof input !== 'string') throw new ApiError('invalid_url');
  const raw = input.trim();
  if (!raw || raw.length > LIMITS.urlLength) throw new ApiError('invalid_url');

  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new ApiError('invalid_url');
  }
  const hostname = url.hostname.toLowerCase();
  if (url.protocol !== 'https:' || url.username || url.password || url.port) {
    throw new ApiError('invalid_url');
  }

  if (SHORT_LINK_HOSTS.has(hostname)) {
    if (!/^\/[A-Za-z0-9_-]{4,32}\/?$/.test(url.pathname)) throw new ApiError('invalid_url');
    return { kind: 'short', url: `https://${hostname}${url.pathname}` };
  }
  if (!TIKTOK_HOSTS.has(hostname)) throw new ApiError('invalid_url');

  if (/^\/t\/[A-Za-z0-9_-]{4,32}\/?$/.test(url.pathname)) {
    return { kind: 'short', url: `https://www.tiktok.com${url.pathname}` };
  }
  const video = url.pathname.match(/^\/@([A-Za-z0-9._-]{1,64})\/video\/(\d{8,25})\/?$/);
  if (video) {
    return { kind: 'video', canonicalUrl: `https://www.tiktok.com/@${video[1]}/video/${video[2]}` };
  }
  if (/^\/@[^/]+\/(photo|live)\//.test(url.pathname)) throw new ApiError('unsupported_content');
  throw new ApiError('invalid_url');
}

// Follows short-link redirects manually, re-validating every hop against the TikTok allowlist.
export async function resolveShortLink(startUrl, fetchImpl = fetch) {
  let current = startUrl;
  for (let hop = 0; hop <= LIMITS.maxRedirects; hop += 1) {
    let response;
    try {
      response = await fetchImpl(current, {
        method: 'GET',
        redirect: 'manual',
        headers: { accept: 'text/html' },
        signal: AbortSignal.timeout(LIMITS.timeoutMs),
      });
    } catch {
      throw new ApiError('upstream_failed');
    }
    const location = response.headers.get('location');
    await discardBody(response);
    if (response.status < 300 || response.status >= 400 || !location) {
      throw new ApiError('invalid_url');
    }

    let next;
    try {
      next = new URL(location, current).toString();
    } catch {
      throw new ApiError('invalid_url');
    }
    const parsed = parseTikTokUrl(next);
    if (parsed.kind === 'video') return parsed.canonicalUrl;
    current = parsed.url;
  }
  throw new ApiError('invalid_url');
}

export function validateThumbnail(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password || isIpLiteral(hostname)) {
      return '';
    }
    return hostMatches(hostname, THUMBNAIL_HOST_SUFFIXES) ? url.toString() : '';
  } catch {
    return '';
  }
}

// Official TikTok oEmbed: public metadata only. A 404/400 means the video is not public.
export async function fetchOEmbed(canonicalUrl, fetchImpl = fetch) {
  let response;
  try {
    response = await fetchImpl(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(canonicalUrl)}`,
      {
        method: 'GET',
        redirect: 'manual',
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(LIMITS.timeoutMs),
      }
    );
  } catch {
    return null;
  }
  if (response.status === 404 || response.status === 400) {
    await discardBody(response);
    throw new ApiError('video_unavailable');
  }
  if (!response.ok) {
    await discardBody(response);
    return null;
  }
  try {
    const data = JSON.parse(await readLimitedText(response, LIMITS.oembedResponseBytes));
    return {
      title: cleanText(data.title, 300),
      author: cleanText(data.author_name, 100),
      thumbnail: validateThumbnail(data.thumbnail_url),
    };
  } catch {
    return null;
  }
}

export function validateDownloadUrl(value, allowedHosts = []) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    if (isIpLiteral(hostname) || hostname === 'localhost' || !hostname.includes('.')) return '';
    if (allowedHosts.length > 0 && !hostMatches(hostname, allowedHosts)) return '';
    return url.toString();
  } catch {
    return '';
  }
}

// Accepts a documented `downloads` array or common play/hdplay/wmplay/music fields.
export function normalizeProviderResponse(payload, allowedHosts = [], { audioOnly = false } = {}) {
  if (!payload || typeof payload !== 'object') return [];
  const data = payload.data && typeof payload.data === 'object' ? payload.data : payload;

  const candidates = [];
  if (Array.isArray(data.downloads)) {
    for (const item of data.downloads) {
      if (!item || typeof item !== 'object') continue;
      const format = cleanText(item.format, 10).toLowerCase();
      const isAudio = format === 'mp3' || format === 'm4a';
      if (format && format !== 'mp4' && !isAudio) continue;
      if (audioOnly && !isAudio) continue;
      candidates.push({
        url: item.url,
        label: cleanText(item.label, 60) || (isAudio ? 'Extract Audio (MP3)' : 'Download HD (MP4)'),
        quality: cleanText(item.quality, 20) || (isAudio ? 'MP3' : 'HD'),
        format: isAudio ? format : 'mp4',
        type: isAudio ? 'audio' : 'video',
      });
    }
  } else {
    if (!audioOnly) {
      candidates.push(
        {
          url: data.hdplay,
          label: 'Download Full HD (1080p MP4)',
          quality: '1080p',
          format: 'mp4',
          type: 'video',
        },
        {
          url: data.play,
          label: 'Download HD (MP4)',
          quality: 'No Watermark',
          format: 'mp4',
          type: 'video',
        },
        {
          url: data.wmplay,
          label: 'Download with Watermark (MP4)',
          quality: 'Watermark',
          format: 'mp4',
          type: 'video',
        }
      );
    }
    if (data.music) {
      candidates.push({
        url: data.music,
        label: 'Extract Audio (MP3)',
        quality: 'MP3',
        format: 'mp3',
        type: 'audio',
      });
    }
  }

  const seen = new Set();
  const downloads = [];
  for (const candidate of candidates) {
    const url = validateDownloadUrl(candidate.url, allowedHosts);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    downloads.push({
      url,
      label: candidate.label,
      quality: candidate.quality,
      format: candidate.format,
      type: candidate.type,
    });
    if (downloads.length >= LIMITS.maxDownloads) break;
  }
  return downloads;
}

function parseHeadersConfig(value) {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    const headers = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (typeof val === 'string' && /^[A-Za-z0-9-]+$/.test(key)) headers[key] = val;
    }
    return headers;
  } catch {
    return {};
  }
}

export function getProviderConfig(env) {
  const raw = env && env.TIKTOK_PROVIDER_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return {
      url,
      headers: parseHeadersConfig(env.TIKTOK_PROVIDER_HEADERS),
      allowedHosts: parseList(env.TIKTOK_DOWNLOAD_HOSTS),
    };
  } catch {
    return null;
  }
}

export function getClientProviderUrl(env) {
  let raw = env && env.TIKTOK_CLIENT_PROVIDER_URL;
  if (typeof raw === 'string' && raw.trim().toLowerCase() === 'off') return '';
  if (!raw) {
    // Use the server provider if it has no credentials; otherwise default to TikWM public API.
    const provider = getProviderConfig(env);
    if (
      provider &&
      !provider.url.search &&
      !provider.url.hash &&
      Object.keys(provider.headers).length === 0
    ) {
      raw = provider.url.toString();
    } else if (!provider) {
      raw = DEFAULT_CLIENT_PROVIDER_URL;
    } else {
      return '';
    }
  }
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
      return '';
    }
    return url.toString();
  } catch {
    return '';
  }
}

async function fetchFromProvider(canonicalUrl, provider, fetchImpl, options = {}) {
  const target = new URL(provider.url);
  target.searchParams.set('url', canonicalUrl);
  let response;
  try {
    response = await fetchImpl(target.toString(), {
      method: 'GET',
      redirect: 'manual',
      headers: { accept: 'application/json', ...provider.headers },
      signal: AbortSignal.timeout(LIMITS.timeoutMs),
    });
  } catch {
    throw new ApiError('upstream_failed');
  }
  if (response.status === 404) {
    await discardBody(response);
    throw new ApiError('video_unavailable');
  }
  if (!response.ok) {
    await discardBody(response);
    throw new ApiError('upstream_failed');
  }
  let payload;
  try {
    payload = JSON.parse(await readLimitedText(response, LIMITS.providerResponseBytes));
  } catch {
    throw new ApiError('upstream_failed');
  }
  const downloads = normalizeProviderResponse(payload, provider.allowedHosts, options);
  if (downloads.length === 0) {
    throw new ApiError('no_downloads');
  }
  return downloads;
}

// Best-effort limiter: uses optional RATE_LIMIT_KV binding, otherwise per-isolate memory.
const memoryBuckets = new Map();

export async function checkRateLimit(env, clientId, now = Date.now()) {
  const windowMs = LIMITS.rateLimitWindowSeconds * 1000;
  const bucket = Math.floor(now / windowMs);
  const key = `tiktok:${clientId}:${bucket}`;
  const retryAfter = Math.max(1, Math.ceil(((bucket + 1) * windowMs - now) / 1000));

  if (env && env.RATE_LIMIT_KV) {
    try {
      const count = Number(await env.RATE_LIMIT_KV.get(key)) || 0;
      if (count >= LIMITS.rateLimitRequests) return { allowed: false, retryAfter };
      await env.RATE_LIMIT_KV.put(key, String(count + 1), {
        expirationTtl: LIMITS.rateLimitWindowSeconds * 2,
      });
      return { allowed: true, retryAfter };
    } catch {
      // Fall through to in-memory limiter if KV is unavailable.
    }
  }
  for (const existing of [...memoryBuckets.keys()]) {
    if (!existing.endsWith(`:${bucket}`)) memoryBuckets.delete(existing);
  }
  const count = (memoryBuckets.get(key) || 0) + 1;
  memoryBuckets.set(key, count);
  return { allowed: count <= LIMITS.rateLimitRequests, retryAfter };
}

export function resetRateLimitMemory() {
  memoryBuckets.clear();
}

function isAllowedOrigin(request, env) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Same-origin or non-browser requests without Origin header
  if (env?.ALLOWED_ORIGIN === '*') return true;
  const allowed = new Set([
    new URL(request.url).origin.toLowerCase(),
    ...parseList(env?.ALLOWED_ORIGINS),
    ...(env?.ALLOWED_ORIGIN ? [env.ALLOWED_ORIGIN.trim().toLowerCase()] : []),
  ]);
  return allowed.has(origin.toLowerCase());
}

// HMAC-signed download tokens for /api/tiktok/download
function toBase64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hmacKey(secret, usage) {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

export function getSigningSecret(env) {
  const secret = env && env.DOWNLOAD_SIGNING_SECRET;
  return typeof secret === 'string' && secret.length >= 16 ? secret : '';
}

export function isProxyableHost(hostname, env) {
  return hostMatches(hostname, [
    ...PROXYABLE_TIKTOK_SUFFIXES,
    ...parseList(env && env.TIKTOK_DOWNLOAD_HOSTS),
  ]);
}

export async function signDownloadToken(secret, payload) {
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(secret, 'sign'),
    new TextEncoder().encode(body)
  );
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifyDownloadToken(secret, token, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 3000) return null;
  const [body, signature, extra] = token.split('.');
  if (!body || !signature || extra !== undefined) return null;
  try {
    const valid = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret, 'verify'),
      fromBase64Url(signature),
      new TextEncoder().encode(body)
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(body)));
    if (!payload || typeof payload.u !== 'string' || typeof payload.e !== 'number' || payload.e < now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

async function attachProxyUrl(item, index, totalCount, canonicalUrl, env) {
  const hostname = new URL(item.url).hostname.toLowerCase();
  if (!isProxyableHost(hostname, env)) {
    return { ...item, proxyUrl: item.url, directSave: false };
  }

  const videoId = canonicalUrl.match(/\/video\/(\d+)$/);
  const ext = item.type === 'audio' ? 'mp3' : 'mp4';
  const filename = `sss-tiktok-${videoId ? videoId[1] : 'video'}${totalCount > 1 ? `-${index + 1}` : ''}.${ext}`;
  const secret = getSigningSecret(env);

  if (secret) {
    const expires = Date.now() + LIMITS.tokenTtlSeconds * 1000;
    const token = await signDownloadToken(secret, { u: item.url, e: expires, f: filename });
    return {
      ...item,
      proxyUrl: `/api/tiktok/download?t=${token}`,
      directSave: true,
    };
  }

  // Fallback to existing /api/stream proxy when DOWNLOAD_SIGNING_SECRET is not configured.
  const params = new URLSearchParams({ url: item.url, filename });
  return {
    ...item,
    proxyUrl: `/api/stream?${params.toString()}`,
    directSave: true,
  };
}

export async function buildDownloaderItems(downloads, video, canonicalUrl, env) {
  const proxied = await Promise.all(
    downloads.map((item, idx) =>
      attachProxyUrl(item, idx, downloads.length, canonicalUrl, env)
    )
  );
  if (proxied.length === 0) return [];

  const variants = proxied.map((item) => ({
    label: item.label,
    quality: item.quality || 'HD',
    type: item.type || 'video',
    url: item.proxyUrl,
    directSave: item.directSave,
  }));

  const title =
    video?.title ||
    (video?.author ? `TikTok by @${video.author}` : 'TikTok Video');

  return [
    {
      title,
      mediaType: variants[0].type,
      quality: variants[0].quality,
      duration: null,
      thumbnail: video?.thumbnail || null,
      downloadUrl: variants[0].url,
      variants,
    },
  ];
}

/**
 * Fallback entry point called by /api/fetch-media when existing TikTok extraction fails.
 * Returns:
 *   - { platform: 'tiktok', source: 'tiktok-provider-fallback', items: [...] }
 *   - OR { platform: 'tiktok', source: 'tiktok-client-fallback', items: [], clientProvider: { ... } }
 * Throws ApiError('video_unavailable') if TikTok oEmbed confirms the video is private/deleted.
 */
export async function tryTikTokFallback(rawUrl, env = {}, { fetchImpl = fetch, audioOnly = false } = {}) {
  const parsed = parseTikTokUrl(rawUrl);
  const canonicalUrl =
    parsed.kind === 'video' ? parsed.canonicalUrl : await resolveShortLink(parsed.url, fetchImpl);

  const metadata = await fetchOEmbed(canonicalUrl, fetchImpl);
  const video = {
    sourceUrl: canonicalUrl,
    title: (metadata && metadata.title) || '',
    author: (metadata && metadata.author) || '',
    thumbnail: (metadata && metadata.thumbnail) || '',
  };

  const provider = getProviderConfig(env);
  const clientProviderUrl = getClientProviderUrl(env);

  let downloads = [];
  if (provider) {
    try {
      downloads = await fetchFromProvider(canonicalUrl, provider, fetchImpl, { audioOnly });
    } catch (error) {
      const retryable =
        error instanceof ApiError &&
        (error.code === 'no_downloads' || error.code === 'upstream_failed');
      if (!retryable || !clientProviderUrl) throw error;
    }
  }

  if (downloads.length > 0) {
    const items = await buildDownloaderItems(downloads, video, canonicalUrl, env);
    return {
      platform: 'tiktok',
      source: 'tiktok-provider-fallback',
      items,
    };
  }

  if (!clientProviderUrl) {
    throw new ApiError('no_downloads');
  }

  const requestUrl = new URL(clientProviderUrl);
  requestUrl.searchParams.set('url', canonicalUrl);
  if (requestUrl.hostname.toLowerCase().includes('tikwm.com') && !requestUrl.searchParams.has('hd')) {
    requestUrl.searchParams.set('hd', '1');
  }
  return {
    platform: 'tiktok',
    source: 'tiktok-client-fallback',
    items: [],
    clientProvider: {
      requestUrl: requestUrl.toString(),
      sourceUrl: canonicalUrl,
      video,
      audioOnly: Boolean(audioOnly),
    },
  };
}

async function readJsonBody(request, maxBytes) {
  let text;
  try {
    text = await readLimitedText(request, maxBytes);
  } catch {
    throw new ApiError('payload_too_large');
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new ApiError('invalid_request');
  }
  if (!body || typeof body !== 'object') throw new ApiError('invalid_request');
  return body;
}

export async function handleTikTokSignOptions(request, env = {}) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(request, env, 'POST, OPTIONS'),
  });
}

// POST /api/tiktok/sign: validates browser-fetched TikTok CDN URLs and returns DownloaderBox items.
export async function handleTikTokSign(request, env = {}) {
  const cors = buildCorsHeaders(request, env, 'POST, OPTIONS');
  try {
    if (request.method !== 'POST') {
      return errorResponse('method_not_allowed', { ...cors, allow: 'POST' });
    }
    if (!isAllowedOrigin(request, env)) {
      return errorResponse('forbidden_origin', cors);
    }
    if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) {
      return errorResponse('unsupported_media_type', cors);
    }

    const limit = await checkRateLimit(
      env,
      `sign:${request.headers.get('cf-connecting-ip') || 'unknown'}`
    );
    if (!limit.allowed) {
      return errorResponse('rate_limited', { ...cors, 'retry-after': String(limit.retryAfter) });
    }

    const body = await readJsonBody(request, LIMITS.signBodyBytes);
    const parsed = parseTikTokUrl(body.sourceUrl);
    if (parsed.kind !== 'video') throw new ApiError('invalid_url');

    const fields = body.data && typeof body.data === 'object' ? body.data : {};
    const audioOnly = Boolean(body.audioOnly);
    const normalizedInput = Array.isArray(fields.downloads)
      ? { downloads: fields.downloads }
      : {
          data: {
            hdplay: fields.hdplay,
            play: fields.play,
            wmplay: fields.wmplay,
            music: fields.music,
          },
        };

    const candidates = normalizeProviderResponse(normalizedInput, [], { audioOnly });
    const trusted = candidates.filter((item) =>
      isProxyableHost(new URL(item.url).hostname.toLowerCase(), env)
    );
    if (trusted.length === 0) throw new ApiError('no_downloads');

    const rawVideo = body.video && typeof body.video === 'object' ? body.video : {};
    const video = {
      sourceUrl: parsed.canonicalUrl,
      title: cleanText(rawVideo.title || fields.title, 300),
      author: cleanText(rawVideo.author, 100),
      thumbnail: validateThumbnail(rawVideo.thumbnail || fields.cover || fields.origin_cover),
    };

    const items = await buildDownloaderItems(trusted, video, parsed.canonicalUrl, env);
    return jsonResponse(
      { ok: true, platform: 'tiktok', source: 'tiktok-client-fallback', items },
      200,
      cors
    );
  } catch (error) {
    if (error instanceof ApiError) return errorResponse(error.code, cors);
    return errorResponse('upstream_failed', cors);
  }
}

// GET /api/tiktok/download?t=<hmac_token>: streams signed TikTok CDN video/audio with 100 MB cap.
export async function handleTikTokDownload(request, env = {}, { fetchImpl = fetch } = {}) {
  try {
    if (request.method !== 'GET') {
      return errorResponse('method_not_allowed', { allow: 'GET' });
    }
    const secret = getSigningSecret(env);
    if (!secret) return errorResponse('service_unavailable');

    const limit = await checkRateLimit(
      env,
      `dl:${request.headers.get('cf-connecting-ip') || 'unknown'}`
    );
    if (!limit.allowed) {
      return errorResponse('rate_limited', { 'retry-after': String(limit.retryAfter) });
    }

    const payload = await verifyDownloadToken(secret, new URL(request.url).searchParams.get('t'));
    if (!payload) return errorResponse('invalid_download');

    const target = validateDownloadUrl(payload.u, parseList(env.TIKTOK_DOWNLOAD_HOSTS));
    if (!target || !isProxyableHost(new URL(target).hostname.toLowerCase(), env)) {
      return errorResponse('invalid_download');
    }

    let upstream;
    const connectController = new AbortController();
    const connectTimer = setTimeout(() => connectController.abort(), LIMITS.timeoutMs);
    try {
      upstream = await fetchImpl(target, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          accept: 'video/mp4,audio/*,*/*',
          referer: 'https://www.tiktok.com/',
        },
        signal: connectController.signal,
      });
    } catch {
      clearTimeout(connectTimer);
      return errorResponse('upstream_failed');
    }
    clearTimeout(connectTimer);

    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    const declared = Number(upstream.headers.get('content-length'));
    const typeOk =
      contentType.startsWith('video/') ||
      contentType.startsWith('audio/') ||
      contentType.startsWith('application/octet-stream');
    if (!upstream.ok || !upstream.body || !typeOk) {
      await discardBody(upstream);
      return errorResponse('upstream_failed');
    }
    if (declared > LIMITS.maxDownloadBytes) {
      await discardBody(upstream);
      return errorResponse('file_too_large');
    }

    let sent = 0;
    const limiter = new TransformStream({
      transform(chunk, controller) {
        sent += chunk.byteLength;
        if (sent > LIMITS.maxDownloadBytes) controller.error(new Error('size limit'));
        else controller.enqueue(chunk);
      },
    });

    const filename =
      cleanText(payload.f, 80).replace(/[^A-Za-z0-9._-]/g, '_') || 'sss-tiktok-video.mp4';
    const isAudio = contentType.startsWith('audio/') || filename.endsWith('.mp3');
    const headers = {
      'content-type': isAudio ? 'audio/mpeg' : 'video/mp4',
      'content-disposition': `attachment; filename="${filename}"`,
      'access-control-expose-headers': 'Content-Disposition',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    };
    if (declared > 0) headers['content-length'] = String(declared);
    return new Response(upstream.body.pipeThrough(limiter), { status: 200, headers });
  } catch {
    return errorResponse('upstream_failed');
  }
}
