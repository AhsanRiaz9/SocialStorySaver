import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  buildUsernameTargetUrl,
  detectPlatformFromHost,
  extractOpenGraphFallback,
  extractTikTokFromHtml,
  extractYouTubeFromHtml,
  isAllowedHostname,
  onRequestOptions,
  onRequestPost,
  parseUserInput,
} from '../functions/api/fetch-media.js';

const ORIGINAL_FETCH = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = ORIGINAL_FETCH;
});

describe('Input validation & SSRF protection', () => {
  it('allows only supported social platform domains and subdomains', () => {
    assert.equal(isAllowedHostname('instagram.com'), true);
    assert.equal(isAllowedHostname('www.instagram.com'), true);
    assert.equal(isAllowedHostname('vm.tiktok.com'), true);
    assert.equal(isAllowedHostname('fb.watch'), true);
    assert.equal(isAllowedHostname('youtu.be'), true);
    assert.equal(isAllowedHostname('www.snapchat.com'), true);

    assert.equal(isAllowedHostname('localhost'), false);
    assert.equal(isAllowedHostname('169.254.169.254'), false);
    assert.equal(isAllowedHostname('evilinstagram.com'), false);
    assert.equal(isAllowedHostname('example.com'), false);
  });

  it('detects platform accurately from hostnames', () => {
    assert.equal(detectPlatformFromHost('www.instagram.com'), 'instagram');
    assert.equal(detectPlatformFromHost('vm.tiktok.com'), 'tiktok');
    assert.equal(detectPlatformFromHost('fb.watch'), 'facebook');
    assert.equal(detectPlatformFromHost('www.snapchat.com'), 'snapchat');
    assert.equal(detectPlatformFromHost('youtube.com'), 'youtube');
    assert.equal(detectPlatformFromHost('youtu.be'), 'youtube');
  });

  it('parses valid URLs and rejects unsupported or malformed inputs', () => {
    const empty = parseUserInput('   ', 'all');
    assert.ok(empty.error);

    const ssrf = parseUserInput('http://127.0.0.1:8080/secret', 'all');
    assert.match(ssrf.error, /Unsupported domain/);

    const badScheme = parseUserInput('javascript:alert(1)', 'all');
    assert.ok(badScheme.error);

    const ig = parseUserInput('https://www.instagram.com/reel/DLU_pe9P9dc/', 'all');
    assert.equal(ig.mode, 'url');
    assert.equal(ig.platform, 'instagram');

    // Cross-platform mismatch must be rejected on platform-specific tool pages
    const ytWithIg = parseUserInput('https://www.instagram.com/reel/DLU_pe9P9dc/', 'youtube');
    assert.match(ytWithIg.error || '', /Instagram.*YouTube/i);

    const fbWithTt = parseUserInput('https://www.tiktok.com/@user/video/123', 'facebook');
    assert.match(fbWithTt.error || '', /TikTok.*Facebook/i);
  });

  it('normalizes @username inputs for Instagram and Snapchat', () => {
    const igUser = parseUserInput('@natgeo', 'instagram');
    assert.equal(igUser.mode, 'username');
    assert.equal(igUser.username, 'natgeo');
    assert.equal(igUser.platform, 'instagram');
    assert.equal(
      buildUsernameTargetUrl(igUser),
      'https://www.instagram.com/natgeo/'
    );

    const snapUser = parseUserInput('snapcreator', 'snapchat');
    assert.equal(snapUser.mode, 'username');
    assert.equal(snapUser.platform, 'snapchat');
    assert.equal(
      buildUsernameTargetUrl(snapUser),
      'https://www.snapchat.com/add/snapcreator'
    );

    const badUser = parseUserInput('../etc/passwd', 'instagram');
    assert.ok(badUser.error);
  });
});

describe('Pure Cloudflare Worker HTML extractors', () => {
  it('extracts YouTube Shorts HD/SD MP4 and M4A audio from ytInitialPlayerResponse', () => {
    const playerJson = JSON.stringify({
      videoDetails: {
        title: 'Sample YT Short',
        lengthSeconds: '45',
        thumbnail: { thumbnails: [{ url: 'https://i.ytimg.com/vi/abc/hq.jpg' }] },
      },
      streamingData: {
        formats: [
          {
            url: 'https://cdn.example/yt-1080.mp4',
            height: 1080,
            mimeType: 'video/mp4',
          },
          {
            url: 'https://cdn.example/yt-360.mp4',
            height: 360,
            mimeType: 'video/mp4',
          },
        ],
        adaptiveFormats: [
          {
            url: 'https://cdn.example/yt-audio.m4a',
            bitrate: 128000,
            mimeType: 'audio/mp4',
          },
        ],
      },
    });
    const html = `<html><script>var ytInitialPlayerResponse = ${playerJson};</script></html>`;

    const videoItems = extractYouTubeFromHtml(html, false);
    assert.equal(videoItems.length, 1);
    assert.equal(videoItems[0].title, 'Sample YT Short');
    assert.equal(videoItems[0].duration, '0:45');
    assert.equal(videoItems[0].thumbnail, 'https://i.ytimg.com/vi/abc/hq.jpg');
    assert.equal(videoItems[0].variants.length, 3);
    assert.equal(videoItems[0].variants[0].url, 'https://cdn.example/yt-1080.mp4');
    assert.equal(videoItems[0].variants[2].type, 'audio');

    const audioItems = extractYouTubeFromHtml(html, true);
    assert.equal(audioItems[0].variants.length, 1);
    assert.equal(audioItems[0].variants[0].type, 'audio');
  });

  it('extracts TikTok MP4 and MP3 from __UNIVERSAL_DATA_FOR_REHYDRATION__', () => {
    const rehydration = JSON.stringify({
      __DEFAULT_SCOPE__: {
        'webapp.video-detail': {
          itemInfo: {
            itemStruct: {
              desc: 'Trending Dance Clip',
              video: {
                playAddr: 'https://cdn.example/tiktok-clean.mp4',
                ratio: '1080p',
                duration: 18,
                cover: 'https://cdn.example/tiktok-cover.jpg',
              },
              music: {
                playUrl: 'https://cdn.example/tiktok-sound.mp3',
              },
            },
          },
        },
      },
    });
    const html = `<html><script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${rehydration}</script></html>`;

    const items = extractTikTokFromHtml(html, false);
    assert.equal(items.length, 1);
    assert.equal(items[0].title, 'Trending Dance Clip');
    assert.equal(items[0].duration, '0:18');
    assert.equal(items[0].variants[0].url, 'https://cdn.example/tiktok-clean.mp4');
    assert.equal(items[0].variants[1].url, 'https://cdn.example/tiktok-sound.mp3');
  });

  it('extracts OpenGraph og:video and og:image fallback cleanly', () => {
    const html = `
      <html><head>
        <meta property="og:title" content="Public IG Reel" />
        <meta property="og:video:secure_url" content="https://scontent.cdninstagram.com/reel.mp4?a=1&amp;b=2" />
        <meta property="og:image" content="https://scontent.cdninstagram.com/thumb.jpg" />
      </head></html>
    `;
    const items = extractOpenGraphFallback(html, 'instagram');
    assert.equal(items.length, 1);
    assert.equal(items[0].title, 'Public IG Reel');
    assert.equal(
      items[0].downloadUrl,
      'https://scontent.cdninstagram.com/reel.mp4?a=1&b=2'
    );
    assert.equal(items[0].thumbnail, 'https://scontent.cdninstagram.com/thumb.jpg');
  });
});

describe('Cloudflare Pages Function handlers (onRequestOptions / onRequestPost)', () => {
  it('returns 204 CORS headers for OPTIONS preflight', async () => {
    const res = await onRequestOptions({ env: { ALLOWED_ORIGIN: 'https://socialstorysaver.com' } });
    assert.equal(res.status, 204);
    assert.equal(
      res.headers.get('Access-Control-Allow-Origin'),
      'https://socialstorysaver.com'
    );
  });

  it('returns 400 on invalid JSON or blocked SSRF domain', async () => {
    const badJsonRes = await onRequestPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        body: '{broken',
      }),
      env: {},
    });
    assert.equal(badJsonRes.status, 400);

    const ssrfRes = await onRequestPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: 'http://169.254.169.254/latest' }),
      }),
      env: {},
    });
    assert.equal(ssrfRes.status, 400);
  });

  it('serves demo preview card when DEMO_MODE=true', async () => {
    const res = await onRequestPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.instagram.com/reel/DLU_pe9P9dc/',
          platform: 'instagram',
        }),
      }),
      env: { DEMO_MODE: 'true' },
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.isDemo, true);
    assert.equal(data.items[0].variants.length, 3);
  });

  it('extracts public video in Pure Cloudflare Worker mode', async () => {
    globalThis.fetch = async () =>
      new Response(
        `<html><head>
          <meta property="og:title" content="Sample Public FB Reel" />
          <meta property="og:video" content="https://video.xx.fbcdn.net/sample.mp4" />
        </head></html>`,
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );

    const res = await onRequestPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.facebook.com/reel/123456789',
          platform: 'facebook',
        }),
      }),
      env: {},
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.source, 'cloudflare-worker');
    assert.equal(data.items[0].downloadUrl, 'https://video.xx.fbcdn.net/sample.mp4');
  });

  it('reports 422 clearly when platform returns login/rate-limit wall', async () => {
    globalThis.fetch = async () =>
      new Response('<html>Please log in at /accounts/login</html>', { status: 403 });

    const res = await onRequestPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.instagram.com/reel/DLU_pe9P9dc/',
          platform: 'instagram',
        }),
      }),
      env: {},
    });

    assert.equal(res.status, 422);
    const data = await res.json();
    assert.match(data.error, /login\/rate-limit gate/i);
  });

  it('fails over across comma-separated YTDLP_API_URLS', async () => {
    const calledUrls = [];
    globalThis.fetch = async (url) => {
      calledUrls.push(String(url));
      if (String(url).includes('primary')) {
        return new Response(JSON.stringify({ detail: 'Primary busy' }), { status: 503 });
      }
      return new Response(
        JSON.stringify({
          ok: true,
          items: [
            {
              title: 'Backup Extracted Reel',
              mediaType: 'video',
              quality: '1080p',
              downloadUrl: 'https://scontent.cdninstagram.com/backup.mp4',
              variants: [
                {
                  label: 'Download HD (1080p MP4)',
                  url: 'https://scontent.cdninstagram.com/backup.mp4',
                },
              ],
            },
          ],
        }),
        { status: 200 }
      );
    };

    const res = await onRequestPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.instagram.com/reel/DLU_pe9P9dc/',
          platform: 'instagram',
        }),
      }),
      env: {
        YTDLP_API_URLS: 'https://primary.example/extract, https://backup.example/extract',
        YTDLP_API_KEY: 'secret-token',
      },
    });

    assert.equal(res.status, 200);
    assert.deepEqual(calledUrls, [
      'https://primary.example/extract',
      'https://backup.example/extract',
    ]);
    const data = await res.json();
    assert.equal(data.items[0].title, 'Backup Extracted Reel');
  });
});
