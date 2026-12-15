/**
 * Cloudflare Pages Function: GET /api/stream?url=<encoded_cdn_url>&filename=<safe_name>
 *
 * Zero-copy ReadableStream passthrough proxy:
 * - Never buffers full video files in RAM (safe within Cloudflare's 128 MB RAM limit).
 * - Whitelists only known social media CDN hostnames to prevent SSRF / open-proxy abuse.
 * - Adds Content-Disposition: attachment so browsers save files directly to Downloads
 *   without opening a popup tab.
 */

const ALLOWED_CDN_DOMAINS = [
  'fbcdn.net',
  'cdninstagram.com',
  'tiktokcdn.com',
  'tiktokcdn-us.com',
  'tiktokcdn-eu.com',
  'tiktokv.com',
  'tiktok.com',
  'googlevideo.com',
  'ytimg.com',
  'sc-cdn.net',
  'snapchat.com',
];

const WORKER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function isAllowedCdnHost(hostname) {
  const host = (hostname || '').toLowerCase();
  return ALLOWED_CDN_DOMAINS.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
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

export async function onRequestGet(context) {
  const { request } = context;
  const reqUrl = new URL(request.url);
  const targetParam = reqUrl.searchParams.get('url');
  const rawFilename = reqUrl.searchParams.get('filename') || 'socialstorysaver.mp4';

  if (!targetParam) {
    return new Response(JSON.stringify({ error: 'Missing required "url" query parameter.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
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

  if (!isAllowedCdnHost(parsedTarget.hostname)) {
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

  const rangeHeader = request.headers.get('Range');
  if (rangeHeader) {
    upstreamHeaders.set('Range', rangeHeader);
  }

  let upstream;
  try {
    upstream = await fetch(parsedTarget.toString(), {
      method: 'GET',
      redirect: 'follow',
      headers: upstreamHeaders,
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Failed to connect to upstream media CDN.' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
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
  });

  const contentLength = upstream.headers.get('Content-Length');
  if (contentLength) responseHeaders.set('Content-Length', contentLength);

  const acceptRanges = upstream.headers.get('Accept-Ranges');
  if (acceptRanges) responseHeaders.set('Accept-Ranges', acceptRanges);

  const contentRange = upstream.headers.get('Content-Range');
  if (contentRange) responseHeaders.set('Content-Range', contentRange);

  // Zero-copy ReadableStream passthrough (stays well under 128 MB RAM limit)
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export { getRefererForHost, isAllowedCdnHost, sanitizeFilename };
