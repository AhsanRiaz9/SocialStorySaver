/**
 * Multi-Platform Resilient Fallback Core (Instagram, Facebook, YouTube, Snapchat)
 *
 * Mirrors the TikTok fallback architecture for all other platforms:
 * 1. Hop-by-hop SSRF-safe short-link resolution (fb.watch, youtu.be, instagr.am, snapchat.com/t/).
 * 2. Official YouTube oEmbed pre-check (metadata + early private/deleted detection).
 * 3. Optional per-platform or generic server-side provider fallback (*_PROVIDER_URL / MEDIA_PROVIDER_URL).
 * 4. Optional browser-side clientProvider handoff (*_CLIENT_PROVIDER_URL / MEDIA_CLIENT_PROVIDER_URL)
 *    validated and signed via POST /api/media/sign -> GET /api/stream?t=<hmac_token>.
 */

import {
  checkRateLimit,
  getSigningSecret,
  signDownloadToken,
  verifyDownloadToken,
} from './tiktok-fallback.js';

export const PLATFORM_ALLOWED_HOSTS = {
  instagram: ['instagram.com', 'instagr.am'],
  facebook: ['facebook.com', 'fb.watch', 'fb.com'],
  youtube: ['youtube.com', 'youtu.be'],
  snapchat: ['snapchat.com'],
  tiktok: ['tiktok.com'],
};

export const PLATFORM_CDN_HOSTS = {
  instagram: ['cdninstagram.com', 'fbcdn.net'],
  facebook: ['fbcdn.net', 'fbsbx.com'],
  youtube: ['googlevideo.com', 'ytimg.com'],
  snapchat: ['sc-cdn.net', 'snapchat.com'],
  tiktok: [
    'tiktokcdn.com',
    'tiktokcdn-us.com',
    'tiktokcdn-eu.com',
    'tiktokv.com',
    'tiktokv.us',
    'tiktok.com',
  ],
};

export const ALL_ALLOWED_CDN_HOSTS = [
  ...new Set(Object.values(PLATFORM_CDN_HOSTS).flat()),
];

const SHORT_LINK_MATCHERS = {
  facebook: (u) =>
    u.hostname.toLowerCase() === 'fb.watch' ||
    u.hostname.toLowerCase() === 'fb.com' ||
    /^\/share\//i.test(u.pathname),
  youtube: (u) => u.hostname.toLowerCase() === 'youtu.be',
  instagram: (u) => u.hostname.toLowerCase() === 'instagr.am',
  snapchat: (u) =>
    u.hostname.toLowerCase() === 't.snapchat.com' || /^\/t\//i.test(u.pathname),
};

export const MEDIA_LIMITS = {
  signBodyBytes: 16384,
  providerResponseBytes: 256 * 1024,
  oembedResponseBytes: 64 * 1024,
  timeoutMs: 8000,
  maxRedirects: 3,
  maxVariants: 6,
  maxDownloadBytes: 100 * 1024 * 1024,
  tokenTtlSeconds: 600,
};

export class MediaFallbackError extends Error {
  constructor(code, message) {
    super(message || code);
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
  const host = (hostname || '').toLowerCase();
  return suffixes.some((suffix) => host === suffix || host.endsWith('.' + suffix));
}

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

async function readLimitedText(response, maxBytes) {
  const declared = Number(response.headers.get('content-length'));
  if (declared > maxBytes) throw new MediaFallbackError('upstream_failed', 'Upstream response too large.');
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
      throw new MediaFallbackError('upstream_failed', 'Upstream response too large.');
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

export function isTrustedMediaCdnUrl(value, platform, env = {}) {
  if (typeof value !== 'string' || value.length > 4096) return '';
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    if (isIpLiteral(hostname) || hostname === 'localhost' || !hostname.includes('.')) return '';

    const platformHosts = PLATFORM_CDN_HOSTS[platform] || ALL_ALLOWED_CDN_HOSTS;
    const extraHosts = parseList(env?.MEDIA_DOWNLOAD_HOSTS);
    const allowed = [...platformHosts, ...extraHosts];
    return hostMatches(hostname, allowed) ? url.toString() : '';
  } catch {
    return '';
  }
}

// Hop-by-hop redirect resolver for fb.watch, youtu.be, instagr.am, snapchat.com/t/...
export async function resolvePlatformShortLink(rawUrl, platform, fetchImpl = fetch) {
  const allowedHosts = PLATFORM_ALLOWED_HOSTS[platform];
  if (!allowedHosts) return rawUrl;

  let currentUrl;
  try {
    currentUrl = new URL(rawUrl);
  } catch {
    return rawUrl;
  }

  const isShort = SHORT_LINK_MATCHERS[platform]?.(currentUrl);
  if (!isShort) return currentUrl.toString();

  let current = currentUrl.toString();
  for (let hop = 0; hop < MEDIA_LIMITS.maxRedirects; hop += 1) {
    let response;
    try {
      response = await fetchImpl(current, {
        method: 'GET',
        redirect: 'manual',
        headers: { accept: 'text/html' },
        signal: AbortSignal.timeout(MEDIA_LIMITS.timeoutMs),
      });
    } catch {
      return current;
    }

    const location = response.headers.get('location');
    await discardBody(response);
    if (response.status < 300 || response.status >= 400 || !location) {
      return current;
    }

    let next;
    try {
      next = new URL(location, current);
    } catch {
      throw new MediaFallbackError('invalid_url', 'Short link redirected to an invalid URL.');
    }

    if (
      next.protocol !== 'https:' ||
      next.username ||
      next.password ||
      isIpLiteral(next.hostname) ||
      !hostMatches(next.hostname, allowedHosts)
    ) {
      throw new MediaFallbackError('invalid_url', 'Short link redirected outside allowed platform domains.');
    }

    current = next.toString();
    if (!SHORT_LINK_MATCHERS[platform]?.(next)) {
      return current;
    }
  }

  return current;
}

// Official YouTube public oEmbed: no API key required; 404/401 means private or removed.
export async function fetchYouTubeOEmbed(videoUrl, fetchImpl = fetch) {
  let response;
  try {
    response = await fetchImpl(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`,
      {
        method: 'GET',
        redirect: 'manual',
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(MEDIA_LIMITS.timeoutMs),
      }
    );
  } catch {
    return null;
  }

  if (response.status === 404 || response.status === 401 || response.status === 400) {
    await discardBody(response);
    throw new MediaFallbackError(
      'video_unavailable',
      'This YouTube video is private, removed, or not publicly available.'
    );
  }
  if (!response.ok) {
    await discardBody(response);
    return null;
  }

  try {
    const data = JSON.parse(await readLimitedText(response, MEDIA_LIMITS.oembedResponseBytes));
    const thumb = isTrustedMediaCdnUrl(data.thumbnail_url, 'youtube') || '';
    return {
      title: cleanText(data.title, 300),
      author: cleanText(data.author_name, 100),
      thumbnail: thumb,
    };
  } catch {
    return null;
  }
}

export function getPlatformProviderConfig(platform, env = {}) {
  const upper = String(platform || '').toUpperCase();
  const rawUrl = env?.[`${upper}_PROVIDER_URL`] || env?.MEDIA_PROVIDER_URL || '';
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    const rawHeaders = env?.[`${upper}_PROVIDER_HEADERS`] || env?.MEDIA_PROVIDER_HEADERS || '';
    return {
      url,
      headers: parseHeadersConfig(rawHeaders),
    };
  } catch {
    return null;
  }
}

export function getPlatformClientProviderUrl(platform, env = {}) {
  const upper = String(platform || '').toUpperCase();
  const specific = env?.[`${upper}_CLIENT_PROVIDER_URL`];
  if (typeof specific === 'string' && specific.trim().toLowerCase() === 'off') return '';
  const raw = specific || env?.MEDIA_CLIENT_PROVIDER_URL || '';
  if (!raw || raw.trim().toLowerCase() === 'off') return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.hash) return '';
    return url.toString();
  } catch {
    return '';
  }
}

// Normalizes responses from generic / Cobalt / yt-dlp / TikWM-style providers into safe variants.
export function normalizePlatformProviderPayload(payload, platform, env = {}, { audioOnly = false } = {}) {
  if (!payload || typeof payload !== 'object') return [];
  const data = payload.data && typeof payload.data === 'object' ? payload.data : payload;

  const candidates = [];

  if (Array.isArray(data.items) && data.items.length > 0) {
    for (const item of data.items) {
      if (!item || typeof item !== 'object') continue;
      const itemVariants = Array.isArray(item.variants) ? item.variants : [];
      if (itemVariants.length > 0) {
        for (const v of itemVariants) {
          if (!v || typeof v !== 'object') continue;
          const type = v.type === 'audio' ? 'audio' : v.type === 'image' ? 'image' : 'video';
          if (audioOnly && type !== 'audio') continue;
          candidates.push({
            url: v.url,
            label: cleanText(v.label, 60) || (type === 'audio' ? 'Extract Audio (M4A)' : 'Download HD (MP4)'),
            quality: cleanText(v.quality, 24) || 'HD',
            type,
            title: cleanText(item.title, 200),
            thumbnail: item.thumbnail,
          });
        }
      } else if (item.downloadUrl) {
        const type = item.mediaType === 'audio' ? 'audio' : item.mediaType === 'image' ? 'image' : 'video';
        if (!audioOnly || type === 'audio') {
          candidates.push({
            url: item.downloadUrl,
            label: type === 'image' ? 'Download Photo (HD)' : 'Download HD (MP4)',
            quality: cleanText(item.quality, 24) || 'HD',
            type,
            title: cleanText(item.title, 200),
            thumbnail: item.thumbnail,
          });
        }
      }
    }
  } else if (Array.isArray(data.downloads)) {
    for (const item of data.downloads) {
      if (!item || typeof item !== 'object') continue;
      const fmt = cleanText(item.format, 12).toLowerCase();
      const type = fmt === 'mp3' || fmt === 'm4a' ? 'audio' : fmt === 'jpg' || fmt === 'png' || fmt === 'webp' ? 'image' : 'video';
      if (audioOnly && type !== 'audio') continue;
      candidates.push({
        url: item.url,
        label: cleanText(item.label, 60) || (type === 'audio' ? 'Extract Audio' : type === 'image' ? 'Download Photo (HD)' : 'Download HD (MP4)'),
        quality: cleanText(item.quality, 24) || 'HD',
        type,
      });
    }
  } else if (data.status === 'picker' && Array.isArray(data.picker)) {
    for (const item of data.picker) {
      if (!item || typeof item !== 'object') continue;
      const type = item.type === 'photo' ? 'image' : 'video';
      if (audioOnly && type !== 'audio') continue;
      candidates.push({
        url: item.url,
        label: type === 'image' ? 'Download Photo (HD)' : 'Download HD (MP4)',
        quality: type === 'image' ? 'Original' : 'HD',
        type,
        thumbnail: item.thumb,
      });
    }
  } else {
    const videoCandidates = [
      { url: data.hdplay || data.hd || data.hd_url, label: 'Download Full HD (1080p MP4)', quality: '1080p', type: 'video' },
      { url: data.play || data.sd || data.video_url || data.url, label: 'Download HD (MP4)', quality: 'HD', type: 'video' },
    ];
    if (!audioOnly) {
      candidates.push(...videoCandidates);
    }
    if (data.music || data.audio || data.audio_url) {
      candidates.push({
        url: data.music || data.audio || data.audio_url,
        label: 'Extract Audio (MP3)',
        quality: 'MP3',
        type: 'audio',
      });
    }
    if (!audioOnly && (data.image || data.image_url)) {
      candidates.push({
        url: data.image || data.image_url,
        label: 'Download Photo (HD)',
        quality: 'Original',
        type: 'image',
      });
    }
  }

  const seen = new Set();
  const trusted = [];
  for (const c of candidates) {
    const validUrl = isTrustedMediaCdnUrl(c.url, platform, env);
    if (!validUrl || seen.has(validUrl)) continue;
    seen.add(validUrl);
    trusted.push({
      url: validUrl,
      label: c.label,
      quality: c.quality,
      type: c.type,
      title: c.title || '',
      thumbnail: isTrustedMediaCdnUrl(c.thumbnail, platform, env) || '',
    });
    if (trusted.length >= MEDIA_LIMITS.maxVariants) break;
  }
  return trusted;
}

export async function buildSignedStreamUrl(mediaUrl, filename, env = {}) {
  const secret = getSigningSecret(env);
  if (secret) {
    const expires = Date.now() + MEDIA_LIMITS.tokenTtlSeconds * 1000;
    const token = await signDownloadToken(secret, { u: mediaUrl, e: expires, f: filename });
    return `/api/stream?t=${token}`;
  }
  const params = new URLSearchParams({ url: mediaUrl, filename });
  return `/api/stream?${params.toString()}`;
}

export async function verifyStreamToken(secret, token) {
  return verifyDownloadToken(secret, token);
}

export async function buildPlatformItems(trustedVariants, metadata, platform, env = {}) {
  if (!trustedVariants || trustedVariants.length === 0) return [];

  const title =
    metadata?.title ||
    trustedVariants[0].title ||
    (metadata?.author ? `${platform.toUpperCase()} by ${metadata.author}` : `${platform.toUpperCase()} Public Media`);

  const safeBase = title
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42)
    .toLowerCase() || platform;

  const variants = await Promise.all(
    trustedVariants.map(async (v, idx) => {
      const ext = v.type === 'audio' ? 'm4a' : v.type === 'image' ? 'jpg' : 'mp4';
      const filename = `sss-${safeBase}${trustedVariants.length > 1 ? `-${idx + 1}` : ''}.${ext}`;
      const streamUrl = await buildSignedStreamUrl(v.url, filename, env);
      return {
        label: v.label,
        quality: v.quality,
        type: v.type,
        url: streamUrl,
        directSave: true,
      };
    })
  );

  return [
    {
      title,
      mediaType: variants[0].type,
      quality: variants[0].quality,
      duration: null,
      thumbnail: metadata?.thumbnail || trustedVariants[0].thumbnail || null,
      downloadUrl: variants[0].url,
      variants,
    },
  ];
}

/**
 * Fallback entry point for Instagram, Facebook, YouTube, Snapchat when primary & direct Worker
 * extraction fail. Returns null if no fallback provider is configured (preserving the original error).
 */
export async function tryPlatformFallback(
  rawUrl,
  platform,
  env = {},
  { fetchImpl = fetch, audioOnly = false } = {}
) {
  const canonicalUrl = await resolvePlatformShortLink(rawUrl, platform, fetchImpl);

  let metadata = { title: '', author: '', thumbnail: '' };
  if (platform === 'youtube') {
    const ytMeta = await fetchYouTubeOEmbed(canonicalUrl, fetchImpl);
    if (ytMeta) metadata = ytMeta;
  }

  const provider = getPlatformProviderConfig(platform, env);
  const clientProviderUrl = getPlatformClientProviderUrl(platform, env);

  if (!provider && !clientProviderUrl) {
    return null;
  }

  if (provider) {
    try {
      const target = new URL(provider.url);
      target.searchParams.set('url', canonicalUrl);
      target.searchParams.set('platform', platform);
      const res = await fetchImpl(target.toString(), {
        method: 'GET',
        redirect: 'manual',
        headers: { accept: 'application/json', ...provider.headers },
        signal: AbortSignal.timeout(MEDIA_LIMITS.timeoutMs),
      });
      if (res.ok) {
        const payload = JSON.parse(await readLimitedText(res, MEDIA_LIMITS.providerResponseBytes));
        const variants = normalizePlatformProviderPayload(payload, platform, env, { audioOnly });
        if (variants.length > 0) {
          const items = await buildPlatformItems(variants, metadata, platform, env);
          return {
            platform,
            source: `${platform}-provider-fallback`,
            items,
          };
        }
      } else {
        await discardBody(res);
      }
    } catch {
      // Fall through to clientProvider if configured.
    }
  }

  if (!clientProviderUrl) {
    return null;
  }

  const requestUrl = new URL(clientProviderUrl);
  requestUrl.searchParams.set('url', canonicalUrl);
  requestUrl.searchParams.set('platform', platform);
  return {
    platform,
    source: `${platform}-client-fallback`,
    items: [],
    clientProvider: {
      requestUrl: requestUrl.toString(),
      signEndpoint: '/api/media/sign',
      platform,
      sourceUrl: canonicalUrl,
      video: metadata,
      audioOnly: Boolean(audioOnly),
    },
  };
}

function buildCorsHeaders(request, env, methods = 'POST, OPTIONS') {
  const configured = env?.ALLOWED_ORIGIN;
  const reqOrigin = request?.headers?.get?.('origin');
  const allowOrigin = configured && configured !== '*' ? configured : reqOrigin || '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
}

function isAllowedOrigin(request, env) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  if (env?.ALLOWED_ORIGIN === '*') return true;
  const allowed = new Set([
    new URL(request.url).origin.toLowerCase(),
    ...parseList(env?.ALLOWED_ORIGINS),
    ...(env?.ALLOWED_ORIGIN ? [env.ALLOWED_ORIGIN.trim().toLowerCase()] : []),
  ]);
  return allowed.has(origin.toLowerCase());
}

export async function handleMediaSignOptions(request, env = {}) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(request, env, 'POST, OPTIONS'),
  });
}

// POST /api/media/sign: validates browser-fetched CDN URLs for IG/FB/YT/Snap/TikTok and signs /api/stream links.
export async function handleMediaSign(request, env = {}) {
  const cors = buildCorsHeaders(request, env, 'POST, OPTIONS');
  const reply = (body, status) => new Response(JSON.stringify(body), { status, headers: cors });

  try {
    if (request.method !== 'POST') {
      return reply({ ok: false, error: 'Method not allowed.' }, 405);
    }
    if (!isAllowedOrigin(request, env)) {
      return reply({ ok: false, error: 'This request is not allowed from this origin.' }, 403);
    }
    if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) {
      return reply({ ok: false, error: 'Send the request as JSON.' }, 415);
    }

    const limit = await checkRateLimit(
      env,
      `media-sign:${request.headers.get('cf-connecting-ip') || 'unknown'}`
    );
    if (!limit.allowed) {
      return new Response(JSON.stringify({ ok: false, error: 'Too many requests. Please wait a minute.' }), {
        status: 429,
        headers: { ...cors, 'retry-after': String(limit.retryAfter) },
      });
    }

    const text = await readLimitedText(request, MEDIA_LIMITS.signBodyBytes);
    const body = JSON.parse(text);
    if (!body || typeof body !== 'object') {
      return reply({ ok: false, error: 'Invalid JSON request body.' }, 400);
    }

    const platform = String(body.platform || '').toLowerCase();
    const allowedHosts = PLATFORM_ALLOWED_HOSTS[platform];
    if (!allowedHosts) {
      return reply({ ok: false, error: 'Unsupported platform.' }, 400);
    }

    let sourceUrl;
    try {
      sourceUrl = new URL(String(body.sourceUrl || ''));
    } catch {
      return reply({ ok: false, error: 'Invalid source URL.' }, 400);
    }
    if (sourceUrl.protocol !== 'https:' || !hostMatches(sourceUrl.hostname, allowedHosts)) {
      return reply({ ok: false, error: 'Source URL does not match the allowed platform domain.' }, 400);
    }

    const payload = body.data && typeof body.data === 'object' ? body.data : {};
    const variants = normalizePlatformProviderPayload(payload, platform, env, {
      audioOnly: Boolean(body.audioOnly),
    });
    if (variants.length === 0) {
      return reply({ ok: false, error: 'No trusted download options were found for this media.' }, 424);
    }

    const rawVideo = body.video && typeof body.video === 'object' ? body.video : {};
    const metadata = {
      title: cleanText(rawVideo.title || payload.title, 300),
      author: cleanText(rawVideo.author, 100),
      thumbnail: isTrustedMediaCdnUrl(rawVideo.thumbnail || payload.thumbnail || payload.cover, platform, env),
    };

    const items = await buildPlatformItems(variants, metadata, platform, env);
    return reply({ ok: true, platform, source: `${platform}-client-fallback`, items }, 200);
  } catch {
    return reply({ ok: false, error: 'Could not validate media download links.' }, 424);
  }
}
