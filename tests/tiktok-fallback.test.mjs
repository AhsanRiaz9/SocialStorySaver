import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { onRequestPost as fetchMediaPost } from '../functions/api/fetch-media.js';
import { onRequestPost as signPost } from '../functions/api/tiktok/sign.js';
import { onRequestGet as downloadGet } from '../functions/api/tiktok/download.js';
import {
  fetchOEmbed,
  normalizeProviderResponse,
  parseTikTokUrl,
  resetRateLimitMemory,
  resolveShortLink,
  signDownloadToken,
  verifyDownloadToken,
} from '../functions/lib/tiktok-fallback.js';

const ORIGINAL_FETCH = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = ORIGINAL_FETCH;
  resetRateLimitMemory();
});

describe('TikTok fallback URL parsing & short-link resolution', () => {
  it('canonicalizes standard video URLs and detects short links', () => {
    assert.deepEqual(
      parseTikTokUrl('https://www.tiktok.com/@creator.1/video/7123456789012345678?is_from_webapp=1'),
      { kind: 'video', canonicalUrl: 'https://www.tiktok.com/@creator.1/video/7123456789012345678' }
    );
    assert.deepEqual(parseTikTokUrl('https://vm.tiktok.com/ZM8abc123/'), {
      kind: 'short',
      url: 'https://vm.tiktok.com/ZM8abc123/',
    });
    assert.deepEqual(parseTikTokUrl('https://www.tiktok.com/t/ZT8xyz999/'), {
      kind: 'short',
      url: 'https://www.tiktok.com/t/ZT8xyz999/',
    });
  });

  it('rejects non-HTTPS, non-TikTok, photo/live, and malformed URLs', () => {
    assert.throws(() => parseTikTokUrl('http://www.tiktok.com/@a/video/71234567890'), /Enter a public TikTok/);
    assert.throws(() => parseTikTokUrl('https://evil.com/@a/video/71234567890'), /Enter a public TikTok/);
    assert.throws(() => parseTikTokUrl('https://www.tiktok.com/@a/photo/71234567890'), /Only single TikTok/);
    assert.throws(() => parseTikTokUrl('https://www.tiktok.com/@a/live/71234567890'), /Only single TikTok/);
  });

  it('resolves short links hop-by-hop and blocks redirects to untrusted hosts', async () => {
    const canonical = await resolveShortLink('https://vm.tiktok.com/ZM8abc123/', async () => {
      return new Response(null, {
        status: 302,
        headers: {
          location: 'https://www.tiktok.com/@creator/video/7123456789012345678?sender=1',
        },
      });
    });
    assert.equal(canonical, 'https://www.tiktok.com/@creator/video/7123456789012345678');

    await assert.rejects(
      () =>
        resolveShortLink('https://vm.tiktok.com/ZM8evil/', async () => {
          return new Response(null, {
            status: 302,
            headers: { location: 'https://169.254.169.254/latest/meta-data/' },
          });
        }),
      /Enter a public TikTok/
    );
  });
});

describe('TikTok oEmbed & provider normalization', () => {
  it('extracts oEmbed metadata and throws video_unavailable on 404', async () => {
    const meta = await fetchOEmbed(
      'https://www.tiktok.com/@creator/video/7123456789012345678',
      async () =>
        new Response(
          JSON.stringify({
            title: 'Cool clip',
            author_name: 'creator',
            thumbnail_url: 'https://p16-sign.tiktokcdn-us.com/thumb.jpg',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        )
    );
    assert.deepEqual(meta, {
      title: 'Cool clip',
      author: 'creator',
      thumbnail: 'https://p16-sign.tiktokcdn-us.com/thumb.jpg',
    });

    await assert.rejects(
      () =>
        fetchOEmbed(
          'https://www.tiktok.com/@creator/video/7123456789012345678',
          async () => new Response('Not found', { status: 404 })
        ),
      /private, removed, or not publicly available/
    );
  });

  it('normalizes both TikWM fields and documented downloads arrays', () => {
    const fromTikWm = normalizeProviderResponse({
      data: {
        hdplay: 'https://v16.tiktokcdn.com/hd.mp4',
        play: 'https://v16.tiktokcdn.com/sd.mp4',
        wmplay: 'https://v16.tiktokcdn.com/wm.mp4',
        music: 'https://sf16.tiktokcdn.com/audio.mp3',
      },
    });
    assert.equal(fromTikWm.length, 4);
    assert.equal(fromTikWm[0].url, 'https://v16.tiktokcdn.com/hd.mp4');
    assert.equal(fromTikWm[3].type, 'audio');

    const fromArray = normalizeProviderResponse({
      downloads: [
        { url: 'https://v16.tiktokcdn.com/a.mp4', label: 'HD MP4', quality: '1080p', format: 'mp4' },
        { url: 'http://insecure.example.com/bad.mp4', label: 'Bad', format: 'mp4' },
      ],
    });
    assert.equal(fromArray.length, 1);
    assert.equal(fromArray[0].url, 'https://v16.tiktokcdn.com/a.mp4');
  });
});

describe('Multi-layer TikTok fallback inside /api/fetch-media', () => {
  it('falls back to clientProvider when existing HTML + TikWM server extraction fails', async () => {
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.includes('/oembed')) {
        return new Response(
          JSON.stringify({
            title: 'Viral Clip',
            author_name: 'tester',
            thumbnail_url: 'https://p16-sign.tiktokcdn.com/cover.jpg',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      // Simulate TikTok HTML block and server-side TikWM rate-limit
      return new Response('Rate limited', { status: 429 });
    };

    const res = await fetchMediaPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.tiktok.com/@tester/video/7123456789012345678',
          platform: 'tiktok',
        }),
      }),
      env: {},
    });

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('X-SSS-Cache'), 'BYPASS');
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.source, 'tiktok-client-fallback');
    assert.ok(data.clientProvider.requestUrl.startsWith('https://www.tikwm.com/api/?url='));
    assert.equal(data.clientProvider.video.title, 'Viral Clip');
  });

  it('uses server-side TIKTOK_PROVIDER_URL fallback when existing extraction fails', async () => {
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.includes('/oembed')) {
        return new Response(
          JSON.stringify({
            title: 'Server Fallback Clip',
            author_name: 'tester',
            thumbnail_url: 'https://p16-sign.tiktokcdn.com/cover.jpg',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      if (target.startsWith('https://custom-provider.example/api')) {
        return new Response(
          JSON.stringify({
            data: {
              hdplay: 'https://v16.tiktokcdn.com/hd-video.mp4',
              play: 'https://v16.tiktokcdn.com/sd-video.mp4',
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      return new Response('Blocked', { status: 403 });
    };

    const res = await fetchMediaPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.tiktok.com/@tester/video/7123456789012345678',
          platform: 'tiktok',
        }),
      }),
      env: {
        TIKTOK_PROVIDER_URL: 'https://custom-provider.example/api',
        DOWNLOAD_SIGNING_SECRET: 'super-secret-signing-key-12345',
      },
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.source, 'tiktok-provider-fallback');
    assert.equal(data.items.length, 1);
    assert.equal(data.items[0].title, 'Server Fallback Clip');
    assert.ok(data.items[0].variants[0].url.startsWith('/api/tiktok/download?t='));
  });
});

describe('/api/tiktok/sign and /api/tiktok/download', () => {
  it('signs trusted TikTok CDN URLs and rejects untrusted hosts', async () => {
    const secret = 'my-strong-hmac-secret-123456';

    // Untrusted host should be rejected
    const badRes = await signPost({
      request: new Request('https://socialstorysaver.com/api/tiktok/sign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://socialstorysaver.com',
        },
        body: JSON.stringify({
          sourceUrl: 'https://www.tiktok.com/@tester/video/7123456789012345678',
          data: { play: 'https://evil.example.com/malware.mp4' },
        }),
      }),
      env: { DOWNLOAD_SIGNING_SECRET: secret },
    });
    assert.equal(badRes.status, 424);

    // Trusted TikTok CDN host should succeed with signed /api/tiktok/download link
    const okRes = await signPost({
      request: new Request('https://socialstorysaver.com/api/tiktok/sign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://socialstorysaver.com',
        },
        body: JSON.stringify({
          sourceUrl: 'https://www.tiktok.com/@tester/video/7123456789012345678',
          video: { title: 'Browser Fallback Video' },
          data: {
            hdplay: 'https://v16.tiktokcdn.com/hd.mp4',
            music: 'https://sf16.tiktokcdn.com/sound.mp3',
          },
        }),
      }),
      env: { DOWNLOAD_SIGNING_SECRET: secret },
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.equal(data.ok, true);
    assert.equal(data.items[0].title, 'Browser Fallback Video');
    assert.ok(data.items[0].variants[0].url.startsWith('/api/tiktok/download?t='));

    // Without DOWNLOAD_SIGNING_SECRET, /api/tiktok/sign falls back to /api/stream
    const streamRes = await signPost({
      request: new Request('https://socialstorysaver.com/api/tiktok/sign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://socialstorysaver.com',
        },
        body: JSON.stringify({
          sourceUrl: 'https://www.tiktok.com/@tester/video/7123456789012345678',
          data: { play: 'https://v16.tiktokcdn.com/sd.mp4' },
        }),
      }),
      env: {},
    });
    assert.equal(streamRes.status, 200);
    const streamData = await streamRes.json();
    assert.ok(streamData.items[0].variants[0].url.startsWith('/api/stream?'));
  });

  it('verifies HMAC tokens and streams video from /api/tiktok/download', async () => {
    const secret = 'my-strong-hmac-secret-123456';
    const token = await signDownloadToken(secret, {
      u: 'https://v16.tiktokcdn.com/clip.mp4',
      e: Date.now() + 60_000,
      f: 'sss-tiktok-7123456789012345678.mp4',
    });

    assert.ok(await verifyDownloadToken(secret, token));
    assert.equal(await verifyDownloadToken(secret, token + 'tampered'), null);

    const bytes = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]);
    globalThis.fetch = async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(bytes);
            controller.close();
          },
        }),
        {
          status: 200,
          headers: {
            'content-type': 'video/mp4',
            'content-length': String(bytes.byteLength),
          },
        }
      );

    const res = await downloadGet({
      request: new Request(`https://socialstorysaver.com/api/tiktok/download?t=${token}`),
      env: { DOWNLOAD_SIGNING_SECRET: secret },
    });
    assert.equal(res.status, 200);
    assert.equal(
      res.headers.get('content-disposition'),
      'attachment; filename="sss-tiktok-7123456789012345678.mp4"'
    );
    assert.deepEqual(new Uint8Array(await res.arrayBuffer()), bytes);
  });
});
