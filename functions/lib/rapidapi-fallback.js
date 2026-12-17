/**
 * RapidAPI All-in-One Social Media Downloader Fallback
 *
 * Last-resort server-side fallback (to preserve RapidAPI credits) when free
 * extraction paths (Cobalt / yt-dlp / Cloudflare Worker direct extraction) fail.
 *
 * Supported platforms on `instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com`:
 *   - Instagram (Reels, Posts, Carousels, Stories, Highlights, @username) -> GET /fetch?url=...
 *   - Facebook (Videos, Reels)                                            -> GET /fetch?url=...
 *   - TikTok (Videos, Slideshows, Music)                                  -> GET /fetch?url=...
 *   - YouTube (Videos, Shorts, MP4/MP3)                                   -> POST /youtube/download
 */

import {
  ALL_ALLOWED_CDN_HOSTS,
  buildSignedStreamUrl,
} from './media-fallback.js';

export const DEFAULT_RAPIDAPI_HOST =
  'instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com';

const SUPPORTED_PLATFORMS = new Set(['instagram', 'facebook', 'youtube', 'tiktok']);
const RAPIDAPI_TIMEOUT_MS = 12000;
const MAX_ITEMS = 20;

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

function cleanText(value, maxLength = 240) {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function validateHttpsUrl(value) {
  if (typeof value !== 'string' || value.length > 4096) return '';
  try {
    const url = new URL(value.trim());
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    if (isIpLiteral(hostname) || hostname === 'localhost' || !hostname.includes('.')) return '';
    return url.toString();
  } catch {
    return '';
  }
}

function detectMediaType(rawType, url, audioOnly) {
  if (audioOnly) return 'audio';
  const t = String(rawType || '').toLowerCase();
  if (t.includes('audio') || t.includes('mp3') || t.includes('music')) return 'audio';
  if (t.includes('image') || t.includes('photo') || t.includes('jpg') || t.includes('png')) {
    return 'image';
  }
  if (t.includes('video') || t.includes('mp4') || t.includes('reel')) return 'video';
  if (/\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)) return 'image';
  if (/\.(mp3|m4a|ogg)(\?|$)/i.test(url)) return 'audio';
  return 'video';
}

export function getRapidApiConfig(env = {}) {
  const apiKey = typeof env?.RAPIDAPI_KEY === 'string' ? env.RAPIDAPI_KEY.trim() : '';
  if (!apiKey) return null;
  const host =
    (typeof env?.RAPIDAPI_HOST === 'string' && env.RAPIDAPI_HOST.trim()) ||
    DEFAULT_RAPIDAPI_HOST;
  if (!/^[a-z0-9.-]+$/i.test(host) || isIpLiteral(host)) return null;
  return {
    apiKey,
    host,
    youtubeEnabled: String(env?.RAPIDAPI_YOUTUBE_ENABLED ?? 'true').toLowerCase() !== 'false',
  };
}

async function formatDownloadLink(rawUrl, filename, env) {
  const validUrl = validateHttpsUrl(rawUrl);
  if (!validUrl) return null;

  const extraHosts =
    typeof env?.MEDIA_DOWNLOAD_HOSTS === 'string'
      ? env.MEDIA_DOWNLOAD_HOSTS.split(',').map((h) => h.trim().toLowerCase()).filter(Boolean)
      : [];
  const hostname = new URL(validUrl).hostname.toLowerCase();
  const canProxy = hostMatches(hostname, [...ALL_ALLOWED_CDN_HOSTS, ...extraHosts]);

  if (canProxy) {
    const proxied = await buildSignedStreamUrl(validUrl, filename, env);
    return { url: proxied, directSave: true };
  }
  // External RapidAPI-hosted download link (e.g. YouTube 10-min signed link): open/save directly.
  return { url: validUrl, directSave: false };
}

function buildSafeFilename(title, platform, ext, index = 0, total = 1) {
  const base =
    (title || platform || 'media')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42)
      .toLowerCase() || platform;
  return `sss-${base}${total > 1 ? `-${index + 1}` : ''}.${ext}`;
}

function formatDuration(seconds) {
  const num = Number(seconds);
  if (!Number.isFinite(num) || num <= 0) return null;
  const total = Math.floor(num);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export async function normalizeRapidApiResponse(payload, platform, options = {}, env = {}) {
  if (!payload || typeof payload !== 'object') return [];

  const root = payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
    ? payload.data
    : payload;

  const audioOnly = Boolean(options.audioOnly);
  const defaultTitle =
    cleanText(root.title || root.caption || payload.title || payload.caption, 200) ||
    `${platform.toUpperCase()} Media`;
  const defaultThumb = validateHttpsUrl(
    root.thumbnail_url ||
      root.thumbnail ||
      root.thumb ||
      root.cover ||
      root.picture ||
      payload.thumbnail_url ||
      payload.thumbnail ||
      payload.thumb
  ) || null;
  const defaultDuration = formatDuration(root.duration ?? payload.duration);

  // 1. Album / Carousel / Multi-item array (`items: [...]` or top-level array)
  const rawList = Array.isArray(root.items)
    ? root.items
    : Array.isArray(payload.items)
      ? payload.items
      : Array.isArray(root.medias)
        ? root.medias
        : Array.isArray(payload)
          ? payload
          : null;

  if (rawList && rawList.length > 0) {
    const results = [];
    for (let i = 0; i < Math.min(rawList.length, MAX_ITEMS); i += 1) {
      const entry = rawList[i];
      if (!entry || typeof entry !== 'object') continue;
      const rawUrl = entry.download_url || entry.url || entry.video_url || entry.image_url || entry.media;
      const valid = validateHttpsUrl(rawUrl);
      if (!valid) continue;

      const mediaType = detectMediaType(entry.type || entry.media_type, valid, audioOnly);
      if (audioOnly && mediaType !== 'audio') continue;

      const ext = mediaType === 'audio' ? 'mp3' : mediaType === 'image' ? 'jpg' : 'mp4';
      const itemTitle =
        cleanText(entry.title || entry.caption, 180) ||
        (rawList.length > 1 ? `${defaultTitle} — Item ${i + 1}` : defaultTitle);
      const filename = buildSafeFilename(itemTitle, platform, ext, i, rawList.length);
      const link = await formatDownloadLink(valid, filename, env);
      if (!link) continue;

      const quality =
        cleanText(entry.quality || entry.format, 24) ||
        (mediaType === 'audio' ? 'MP3' : mediaType === 'image' ? 'Original' : 'HD');
      const label =
        mediaType === 'audio'
          ? 'Extract Audio (MP3)'
          : mediaType === 'image'
            ? rawList.length > 1
              ? `Download Slide ${i + 1} (JPG)`
              : 'Download Photo (HD)'
            : `Download HD (${quality} MP4)`;

      results.push({
        title: itemTitle,
        mediaType,
        quality,
        duration: formatDuration(entry.duration) || defaultDuration,
        thumbnail:
          validateHttpsUrl(entry.thumbnail_url || entry.thumbnail || entry.thumb || entry.cover) ||
          defaultThumb,
        downloadUrl: link.url,
        variants: [
          {
            label,
            quality,
            type: mediaType,
            url: link.url,
            directSave: link.directSave,
          },
        ],
      });
    }
    return results;
  }

  // 2. Single file (`download_url`, `url`, `link`, `video_url`, `hd_url`, `music`)
  const variants = [];
  const primaryRaw =
    root.download_url ||
    root.hd_url ||
    root.video_url ||
    root.url ||
    root.link ||
    root.media ||
    payload.download_url;

  if (primaryRaw) {
    const valid = validateHttpsUrl(primaryRaw);
    if (valid) {
      const mediaType = detectMediaType(root.type || payload.type, valid, audioOnly);
      const ext = mediaType === 'audio' ? 'mp3' : mediaType === 'image' ? 'jpg' : 'mp4';
      const quality =
        cleanText(root.quality || root.format || options.quality, 24) ||
        (mediaType === 'audio' ? 'MP3' : mediaType === 'image' ? 'Original' : '1080p');
      const filename = buildSafeFilename(defaultTitle, platform, ext);
      const link = await formatDownloadLink(valid, filename, env);
      if (link) {
        const label =
          mediaType === 'audio'
            ? 'Extract Audio (MP3)'
            : mediaType === 'image'
              ? 'Download Photo (HD)'
              : `Download HD (${quality.endsWith('p') ? quality : 'MP4'})`;
        variants.push({
          label,
          quality,
          type: mediaType,
          url: link.url,
          directSave: link.directSave,
        });
      }
    }
  }

  const audioRaw = root.music || root.audio_url || root.mp3;
  if (audioRaw && audioRaw !== primaryRaw) {
    const validAudio = validateHttpsUrl(audioRaw);
    if (validAudio) {
      const filename = buildSafeFilename(defaultTitle, platform, 'mp3');
      const link = await formatDownloadLink(validAudio, filename, env);
      if (link) {
        variants.push({
          label: 'Extract Audio (MP3)',
          quality: 'MP3',
          type: 'audio',
          url: link.url,
          directSave: link.directSave,
        });
      }
    }
  }

  if (variants.length === 0) return [];

  return [
    {
      title: defaultTitle,
      mediaType: variants[0].type,
      quality: variants[0].quality,
      duration: defaultDuration,
      thumbnail: defaultThumb,
      downloadUrl: variants[0].url,
      variants,
    },
  ];
}

/**
 * Last-resort RapidAPI fallback for Instagram, Facebook, YouTube, and TikTok.
 * Returns `{ platform, source: 'rapidapi-fallback', items }` or `null` if unconfigured/unsupported/failed.
 */
export async function tryRapidApiFallback(
  targetUrl,
  platform,
  options = {},
  env = {},
  { fetchImpl = fetch } = {}
) {
  if (!SUPPORTED_PLATFORMS.has(platform)) return null;
  const config = getRapidApiConfig(env);
  if (!config) return null;
  if (platform === 'youtube' && !config.youtubeEnabled) return null;

  const baseHeaders = {
    'x-rapidapi-key': config.apiKey,
    'x-rapidapi-host': config.host,
    accept: 'application/json',
  };

  try {
    let response;
    if (platform === 'youtube') {
      const requestedFormat = options.audioOnly
        ? 'mp3'
        : options.quality === '720'
          ? '720p'
          : '1080p';

      response = await fetchImpl(`https://${config.host}/youtube/download`, {
        method: 'POST',
        headers: {
          ...baseHeaders,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          url: targetUrl,
          format: requestedFormat,
        }),
        signal: AbortSignal.timeout(RAPIDAPI_TIMEOUT_MS),
      });
    } else {
      const endpoint = `https://${config.host}/fetch?url=${encodeURIComponent(targetUrl)}`;
      response = await fetchImpl(endpoint, {
        method: 'GET',
        headers: baseHeaders,
        signal: AbortSignal.timeout(RAPIDAPI_TIMEOUT_MS),
      });
    }

    if (!response.ok) {
      await response.body?.cancel?.().catch(() => {});
      return null;
    }

    const payload = await response.json().catch(() => null);
    if (!payload) return null;

    const items = await normalizeRapidApiResponse(payload, platform, options, env);
    if (items.length === 0) return null;

    return {
      platform,
      source: 'rapidapi-fallback',
      items,
    };
  } catch {
    return null;
  }
}
