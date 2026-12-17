import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { onRequestPost as fetchMediaPost } from '../functions/api/fetch-media.js';
import { onRequestPost as mediaSignPost } from '../functions/api/media/sign.js';
import { onRequestGet as streamGet } from '../functions/api/stream.js';
import {
  fetchYouTubeOEmbed,
  normalizePlatformProviderPayload,
  resolvePlatformShortLink,
} from '../functions/lib/media-fallback.js';
import { resetRateLimitMemory, signDownloadToken } from '../functions/lib/tiktok-fallback.js';

const ORIGINAL_FETCH = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = ORIGINAL_FETCH;
  resetRateLimitMemory();
});

describe('Multi-platform short-link resolver & YouTube oEmbed', () => {
  it('resolves fb.watch / youtu.be / instagr.am short links and blocks SSRF redirects', async () => {
    const fbResolved = await resolvePlatformShortLink(
      'https://fb.watch/abc123/',
      'facebook',
      async () =>
        new Response(null, {
          status: 302,
          headers: { location: 'https://www.facebook.com/watch/?v=123456789' },
        })
    );
    assert.equal(fbResolved, 'https://www.facebook.com/watch/?v=123456789');

    await assert.rejects(
      () =>
        resolvePlatformShortLink('https://fb.watch/evil/', 'facebook', async () =>
          new Response(null, {
            status: 302,
            headers: { location: 'https://169.254.169.254/latest' },
          })
        ),
      /outside allowed platform domains/
    );
  });

  it('extracts YouTube oEmbed metadata and detects unavailable videos', async () => {
    const meta = await fetchYouTubeOEmbed('https://www.youtube.com/shorts/abc12345678', async () =>
      new Response(
        JSON.stringify({
          title: 'Public YT Short',
          author_name: 'Channel',
          thumbnail_url: 'https://i.ytimg.com/vi/abc12345678/hqdefault.jpg',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );
    assert.equal(meta.title, 'Public YT Short');
    assert.equal(meta.thumbnail, 'https://i.ytimg.com/vi/abc12345678/hqdefault.jpg');

    await assert.rejects(
      () =>
        fetchYouTubeOEmbed('https://www.youtube.com/shorts/private1234', async () =>
          new Response('Not Found', { status: 404 })
        ),
      /private, removed, or not publicly available/
    );
  });
});

describe('Multi-platform fallback chain in /api/fetch-media', () => {
  it('falls back from failed YTDLP_API_URLS to Cloudflare Worker direct extraction on Facebook', async () => {
    globalThis.fetch = async (url) => {
      if (String(url).includes('ytdlp.example')) {
        return new Response(JSON.stringify({ detail: 'yt-dlp busy' }), { status: 503 });
      }
      return new Response(
        `<html><head>
          <meta property="og:title" content="Direct FB Fallback Reel" />
          <meta property="og:video" content="https://video.xx.fbcdn.net/fallback.mp4" />
        </head></html>`,
        { status: 200, headers: { 'content-type': 'text/html' } }
      );
    };

    const res = await fetchMediaPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.facebook.com/reel/987654321',
          platform: 'facebook',
        }),
      }),
      env: { YTDLP_API_URLS: 'https://ytdlp.example/extract' },
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.source, 'cloudflare-worker');
    assert.equal(data.items[0].title, 'Direct FB Fallback Reel');
  });

  it('uses INSTAGRAM_PROVIDER_URL fallback when direct Worker extraction fails', async () => {
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.startsWith('https://ig-provider.example/api')) {
        return new Response(
          JSON.stringify({
            data: {
              hd: 'https://scontent.cdninstagram.com/reel-hd.mp4',
              sd: 'https://scontent.cdninstagram.com/reel-sd.mp4',
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      return new Response('<html>Login required /accounts/login</html>', { status: 403 });
    };

    const res = await fetchMediaPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.instagram.com/reel/DLU_pe9P9dc/',
          platform: 'instagram',
        }),
      }),
      env: {
        INSTAGRAM_PROVIDER_URL: 'https://ig-provider.example/api',
        DOWNLOAD_SIGNING_SECRET: 'multi-platform-signing-secret-123',
      },
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.source, 'instagram-provider-fallback');
    assert.ok(data.items[0].variants[0].url.startsWith('/api/stream?t='));
  });

  it('hands off to clientProvider when MEDIA_CLIENT_PROVIDER_URL is configured and server fails', async () => {
    globalThis.fetch = async () => new Response('Blocked', { status: 403 });

    const res = await fetchMediaPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.snapchat.com/spotlight/W7_EDlXWTBiXAEEniNoMPwAAY',
          platform: 'snapchat',
        }),
      }),
      env: {
        MEDIA_CLIENT_PROVIDER_URL: 'https://cors-provider.example/api',
      },
    });

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('X-SSS-Cache'), 'BYPASS');
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.source, 'snapchat-client-fallback');
    assert.equal(data.clientProvider.signEndpoint, '/api/media/sign');
    assert.equal(data.clientProvider.platform, 'snapchat');
  });
});

describe('/api/media/sign and signed /api/stream?t=...', () => {
  it('validates platform CDN hosts and mints signed /api/stream?t= links', async () => {
    const secret = 'multi-platform-signing-secret-123';

    // Untrusted CDN host must be rejected
    const badRes = await mediaSignPost({
      request: new Request('https://socialstorysaver.com/api/media/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://socialstorysaver.com' },
        body: JSON.stringify({
          platform: 'instagram',
          sourceUrl: 'https://www.instagram.com/reel/DLU_pe9P9dc/',
          data: { hd: 'https://evil.example.com/fake.mp4' },
        }),
      }),
      env: { DOWNLOAD_SIGNING_SECRET: secret },
    });
    assert.equal(badRes.status, 424);

    // Valid CDN host succeeds
    const okRes = await mediaSignPost({
      request: new Request('https://socialstorysaver.com/api/media/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://socialstorysaver.com' },
        body: JSON.stringify({
          platform: 'facebook',
          sourceUrl: 'https://www.facebook.com/reel/123456789',
          video: { title: 'FB Client Fallback' },
          data: { hd: 'https://video.xx.fbcdn.net/hd.mp4' },
        }),
      }),
      env: { DOWNLOAD_SIGNING_SECRET: secret },
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.equal(data.ok, true);
    assert.ok(data.items[0].variants[0].url.startsWith('/api/stream?t='));

    // Stream with valid signed token works
    const bytes = new Uint8Array([1, 2, 3, 4]);
    globalThis.fetch = async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(bytes);
            controller.close();
          },
        }),
        { status: 200, headers: { 'Content-Type': 'video/mp4', 'Content-Length': '4' } }
      );

    const streamRes = await streamGet({
      request: new Request(`https://socialstorysaver.com${data.items[0].variants[0].url}`),
      env: { DOWNLOAD_SIGNING_SECRET: secret, REQUIRE_SIGNED_STREAM: 'true' },
    });
    assert.equal(streamRes.status, 200);
    assert.deepEqual(new Uint8Array(await streamRes.arrayBuffer()), bytes);

    // Unsigned request rejected when REQUIRE_SIGNED_STREAM=true
    const unsignedRes = await streamGet({
      request: new Request(
        'https://socialstorysaver.com/api/stream?url=https%3A%2F%2Fvideo.xx.fbcdn.net%2Fhd.mp4'
      ),
      env: { DOWNLOAD_SIGNING_SECRET: secret, REQUIRE_SIGNED_STREAM: 'true' },
    });
    assert.equal(unsignedRes.status, 403);

    // Tampered token rejected
    const token = await signDownloadToken(secret, {
      u: 'https://video.xx.fbcdn.net/hd.mp4',
      e: Date.now() + 60_000,
      f: 'test.mp4',
    });
    const badTokenRes = await streamGet({
      request: new Request(`https://socialstorysaver.com/api/stream?t=${token}x`),
      env: { DOWNLOAD_SIGNING_SECRET: secret },
    });
    assert.equal(badTokenRes.status, 400);
  });

  it('normalizes Cobalt picker payloads safely', () => {
    const variants = normalizePlatformProviderPayload(
      {
        status: 'picker',
        picker: [
          { type: 'photo', url: 'https://scontent.cdninstagram.com/slide1.jpg' },
          { type: 'video', url: 'https://evil.example.com/bad.mp4' },
        ],
      },
      'instagram'
    );
    assert.equal(variants.length, 1);
    assert.equal(variants[0].type, 'image');
  });
});
