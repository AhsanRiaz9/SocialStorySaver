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
  'tiktokv.us',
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
  const { request } = context;
  const reqUrl = new URL(request.url);
  const targetParam = reqUrl.searchParams.get('url');
  const rawFilename = reqUrl.searchParams.get('filename') || 'socialstorysaver.mp4';
  const ckParam = reqUrl.searchParams.get('ck') || '';
  const ytid = reqUrl.searchParams.get('ytid') || '';
  const itag = reqUrl.searchParams.get('itag') || '';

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
