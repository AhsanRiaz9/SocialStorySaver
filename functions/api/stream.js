/**
 * Cloudflare Pages Function: GET /api/stream?url=<encoded_cdn_url>&filename=<safe_name>
 *
 * Zero-copy ReadableStream passthrough proxy:
 * - Never buffers full video files in RAM (safe within Cloudflare's 128 MB RAM limit).
 * - Whitelists only known social media CDN hostnames to prevent SSRF / open-proxy abuse.
 * - Adds Content-Disposition: attachment so browsers save files directly to Downloads
 *   without opening a popup tab.
 */

import { checkRateLimit, getSigningSecret, verifyDownloadToken } from '../lib/tiktok-fallback.js';

const ALLOWED_CDN_DOMAINS = [
  'fbcdn.net',
  'fbsbx.com',
  'cdninstagram.com',
  'tiktokcdn.com',
  'tiktokcdn-us.com',
  'tiktokcdn-eu.com',
  'tiktokv.com',
  'tiktokv.us',
  'tiktok.com',
  'googlevideo.com',
  'ytimg.com',
  'sc-cdn.net',
  'snapchat.com',
];

const STREAM_CONNECT_TIMEOUT_MS = 8000;
const STREAM_MAX_BYTES = 100 * 1024 * 1024;

const WORKER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function isAllowedCdnHost(hostname, extraHosts = []) {
  const host = (hostname || '').toLowerCase();
  const list = extraHosts.length > 0 ? [...ALLOWED_CDN_DOMAINS, ...extraHosts] : ALLOWED_CDN_DOMAINS;
  return list.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function sanitizeFilename(rawName, fallbackExt = 'mp4') {
  const cleaned = (rawName || 'socialstorysaver')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (!cleaned) return `socialstorysaver.${fallbackExt}`;
  if (/\.[a-z0-9]{2,4}$/i.test(cleaned)) return cleaned;
  return `${cleaned}.${fallbackExt}`;
}

function getRefererForHost(hostname) {
  const host = hostname.toLowerCase();
  if (host.includes('tiktok')) return 'https://www.tiktok.com/';
  if (host.includes('instagram') || host.includes('cdninstagram')) {
    return 'https://www.instagram.com/';
  }
  if (host.includes('fbcdn')) return 'https://www.facebook.com/';
  if (host.includes('googlevideo') || host.includes('ytimg')) {
    return 'https://www.youtube.com/';
  }
  if (host.includes('snapchat') || host.includes('sc-cdn')) {
    return 'https://www.snapchat.com/';
  }
  return null;
}

function fromBase64Url(encoded) {
  if (!encoded || encoded.length > 2048) return '';
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

async function resolveFreshYouTubeUrl(videoId, preferredItag) {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId || '')) return null;
  const clients = [
    {
      clientName: 'IOS',
      clientVersion: '20.10.4',
      deviceModel: 'iPhone16,2',
      userAgent: 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)',
    },
    {
      clientName: 'ANDROID',
      clientVersion: '20.10.38',
      androidSdkVersion: 34,
      userAgent: 'com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip',
    },
  ];
  for (const client of clients) {
    try {
      const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'User-Agent': client.userAgent },
        body: JSON.stringify({
          videoId,
          context: {
            client: {
              clientName: client.clientName,
              clientVersion: client.clientVersion,
              hl: 'en',
              gl: 'US',
              ...(client.androidSdkVersion ? { androidSdkVersion: client.androidSdkVersion } : {}),
              ...(client.deviceModel ? { deviceModel: client.deviceModel } : {}),
            },
          },
          contentCheckOk: true,
          racyCheckOk: true,
        }),
      });
      if (!res.ok) continue;
      const data = await res.json().catch(() => null);
      const all = [
        ...(data?.streamingData?.formats || []),
        ...(data?.streamingData?.adaptiveFormats || []),
      ].filter((f) => f.url);
      if (!all.length) continue;
      if (preferredItag) {
        const exact = all.find((f) => String(f.itag) === String(preferredItag));
        if (exact?.url) return { url: exact.url, userAgent: client.userAgent };
      }
      const fallback = all[0];
      if (fallback?.url) return { url: fallback.url, userAgent: client.userAgent };
    } catch {}
  }

  // Fallback for progressive web formats (e.g. itag 18) from watch HTML on this exact Worker IP
  try {
    const htmlRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: { 'User-Agent': WORKER_USER_AGENT, 'Accept-Language': 'en-US,en;q=0.9' },
    });
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const m = html.match(/"itag"\s*:\s*(\d+)\s*,\s*"url"\s*:\s*"([^"]+)"/);
      if (m?.[2]) {
        const cleanUrl = m[2].replace(/\\u0026/gi, '&').replace(/\\\//g, '/');
        return { url: cleanUrl, userAgent: WORKER_USER_AGENT };
      }
    }
  } catch {}
  return null;
}

export async function onRequestGet(context) {
  const { request, env = {} } = context;
  const reqUrl = new URL(request.url);
  const tokenParam = reqUrl.searchParams.get('t') || '';
  let targetParam = reqUrl.searchParams.get('url');
  let rawFilename = reqUrl.searchParams.get('filename') || 'socialstorysaver.mp4';
  const ckParam = reqUrl.searchParams.get('ck') || '';
  const ytid = reqUrl.searchParams.get('ytid') || '';
  const itag = reqUrl.searchParams.get('itag') || '';

  const secret = getSigningSecret(env);
  if (tokenParam) {
    if (!secret) {
      return new Response(JSON.stringify({ error: 'Signed download service is not configured.' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
    const payload = await verifyDownloadToken(secret, tokenParam);
    if (!payload) {
      return new Response(
        JSON.stringify({ error: 'This download link is invalid or has expired. Please fetch again.' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        }
      );
    }
    targetParam = payload.u;
    if (payload.f) rawFilename = payload.f;
  } else if (env?.REQUIRE_SIGNED_STREAM === 'true' && secret) {
    return new Response(
      JSON.stringify({ error: 'Signed download token is required.' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  if (!targetParam) {
    return new Response(JSON.stringify({ error: 'Missing required "url" query parameter.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const limit = await checkRateLimit(
    env,
    `stream:${request.headers.get('cf-connecting-ip') || 'unknown'}`
  );
  if (!limit.allowed) {
    return new Response(JSON.stringify({ error: 'Too many download requests. Please wait a minute.' }), {
      status: 429,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Retry-After': String(limit.retryAfter),
      },
    });
  }

  let parsedTarget;
  try {
    parsedTarget = new URL(targetParam);
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid target media URL.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  if (parsedTarget.protocol !== 'https:') {
    return new Response(JSON.stringify({ error: 'Only HTTPS CDN URLs are allowed.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const extraHosts =
    typeof env?.MEDIA_DOWNLOAD_HOSTS === 'string'
      ? env.MEDIA_DOWNLOAD_HOSTS.split(',').map((h) => h.trim().toLowerCase()).filter(Boolean)
      : [];
  if (!isAllowedCdnHost(parsedTarget.hostname, extraHosts)) {
    return new Response(JSON.stringify({ error: 'CDN host is not in the allowed social media list.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const upstreamHeaders = new Headers({
    'User-Agent': WORKER_USER_AGENT,
    Accept: '*/*',
  });

  const referer = getRefererForHost(parsedTarget.hostname);
  if (referer) {
    upstreamHeaders.set('Referer', referer);
  }
  if (parsedTarget.hostname.toLowerCase().includes('tiktok')) {
    upstreamHeaders.set('Origin', 'https://www.tiktok.com');
    const decodedCookies = fromBase64Url(ckParam);
    if (decodedCookies) {
      upstreamHeaders.set('Cookie', decodedCookies);
    }
  }

  const rangeHeader = request.headers.get('Range');
  if (rangeHeader) {
    upstreamHeaders.set('Range', rangeHeader);
  }

  let upstream;
  const connectController = new AbortController();
  const connectTimer = setTimeout(() => connectController.abort(), STREAM_CONNECT_TIMEOUT_MS);
  try {
    upstream = await fetch(parsedTarget.toString(), {
      method: 'GET',
      redirect: 'follow',
      headers: upstreamHeaders,
      signal: connectController.signal,
    });
  } catch {
    clearTimeout(connectTimer);
    return new Response(JSON.stringify({ error: 'Failed to connect to upstream media CDN.' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  clearTimeout(connectTimer);

  // YouTube googlevideo.com URLs are IP-bound to the Worker edge IP; if routed to a
  // different edge IP (403), re-resolve a fresh URL via Innertube on THIS exact IP.
  if (
    !upstream.ok &&
    upstream.status !== 206 &&
    ytid &&
    parsedTarget.hostname.toLowerCase().includes('googlevideo')
  ) {
    const fresh = await resolveFreshYouTubeUrl(ytid, itag);
    if (fresh?.url) {
      const retryHeaders = new Headers({
        'User-Agent': fresh.userAgent || WORKER_USER_AGENT,
        Accept: '*/*',
      });
      if (rangeHeader) retryHeaders.set('Range', rangeHeader);
      try {
        upstream = await fetch(fresh.url, {
          method: 'GET',
          redirect: 'follow',
          headers: retryHeaders,
        });
      } catch {}
    }
  }

  if (!upstream.ok && upstream.status !== 206) {
    return new Response(
      JSON.stringify({ error: `Upstream CDN returned HTTP ${upstream.status}.` }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  const declaredBytes = Number(upstream.headers.get('Content-Length'));
  if (declaredBytes > STREAM_MAX_BYTES) {
    await upstream.body?.cancel?.().catch(() => {});
    return new Response(
      JSON.stringify({ error: 'This media file exceeds the 100 MB proxy download limit.' }),
      {
        status: 413,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  const contentType = upstream.headers.get('Content-Type') || 'application/octet-stream';
  const fallbackExt = contentType.includes('audio')
    ? 'm4a'
    : contentType.includes('image')
      ? 'jpg'
      : 'mp4';
  const safeFilename = sanitizeFilename(rawFilename, fallbackExt);

  const responseHeaders = new Headers({
    'Content-Type': contentType,
    'Content-Disposition': `attachment; filename="${safeFilename}"`,
    'Access-Control-Expose-Headers': 'Content-Disposition',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });

  const contentLength = upstream.headers.get('Content-Length');
  if (contentLength) responseHeaders.set('Content-Length', contentLength);

  const acceptRanges = upstream.headers.get('Accept-Ranges');
  if (acceptRanges) responseHeaders.set('Accept-Ranges', acceptRanges);

  const contentRange = upstream.headers.get('Content-Range');
  if (contentRange) responseHeaders.set('Content-Range', contentRange);

  // Zero-copy ReadableStream passthrough with 100 MB byte cap (safe within 128 MB Worker RAM)
  let sent = 0;
  const limiter = new TransformStream({
    transform(chunk, controller) {
      sent += chunk.byteLength;
      if (sent > STREAM_MAX_BYTES) controller.error(new Error('stream size limit'));
      else controller.enqueue(chunk);
    },
  });

  return new Response(upstream.body ? upstream.body.pipeThrough(limiter) : null, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export { getRefererForHost, isAllowedCdnHost, sanitizeFilename };
