import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { onRequestPost as fetchMediaPost } from '../functions/api/fetch-media.js';
import {
  DEFAULT_RAPIDAPI_HOST,
  normalizeRapidApiResponse,
  tryRapidApiFallback,
} from '../functions/lib/rapidapi-fallback.js';

const ORIGINAL_FETCH = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = ORIGINAL_FETCH;
});

describe('RapidAPI fallback normalization & endpoint routing', () => {
  it('handles single download_url on trusted CDN (proxied) and external HTTPS host (direct)', async () => {
    const proxiedItems = await normalizeRapidApiResponse(
      {
        title: 'IG Reel Clip',
        thumbnail: 'https://scontent.cdninstagram.com/thumb.jpg',
        download_url: 'https://scontent.cdninstagram.com/reel.mp4',
      },
      'instagram',
      {},
      { DOWNLOAD_SIGNING_SECRET: 'rapidapi-test-secret-123456' }
    );
    assert.equal(proxiedItems.length, 1);
    assert.equal(proxiedItems[0].title, 'IG Reel Clip');
    assert.ok(proxiedItems[0].variants[0].url.startsWith('/api/stream?t='));
    assert.equal(proxiedItems[0].variants[0].directSave, true);

    const externalItems = await normalizeRapidApiResponse(
      {
        title: 'YT 1080p Video',
        download_url: 'https://dl-proxy.rapidapi-cdn.example/video.mp4?exp=999',
      },
      'youtube',
      { quality: '1080' },
      {}
    );
    assert.equal(externalItems.length, 1);
    assert.equal(
      externalItems[0].variants[0].url,
      'https://dl-proxy.rapidapi-cdn.example/video.mp4?exp=999'
    );
    assert.equal(externalItems[0].variants[0].directSave, false);

    // Rejects HTTP / IP literals
    const badItems = await normalizeRapidApiResponse(
      { download_url: 'http://169.254.169.254/latest' },
      'instagram'
    );
    assert.equal(badItems.length, 0);
  });

  it('handles Instagram album/carousel responses with multiple items', async () => {
    const items = await normalizeRapidApiResponse(
      {
        type: 'album',
        title: 'Travel Carousel',
        items: [
          {
            type: 'image',
            download_url: 'https://scontent.cdninstagram.com/slide1.jpg',
            thumbnail: 'https://scontent.cdninstagram.com/slide1.jpg',
          },
          {
            type: 'video',
            download_url: 'https://scontent.cdninstagram.com/slide2.mp4',
            thumbnail: 'https://scontent.cdninstagram.com/slide2-thumb.jpg',
          },
        ],
      },
      'instagram'
    );

    assert.equal(items.length, 2);
    assert.equal(items[0].mediaType, 'image');
    assert.equal(items[1].mediaType, 'video');
    assert.ok(items[0].variants[0].url.startsWith('/api/stream?'));
    assert.ok(items[1].variants[0].url.startsWith('/api/stream?'));
  });

  it('calls POST /youtube/download for YouTube and respects RAPIDAPI_YOUTUBE_ENABLED=false', async () => {
    let seenUrl = '';
    let seenMethod = '';
    let seenBody = null;
    let seenKey = '';

    const result = await tryRapidApiFallback(
      'https://www.youtube.com/watch?v=HanBb8FonWs',
      'youtube',
      { quality: '1080', audioOnly: false },
      { RAPIDAPI_KEY: 'test-rapid-key' },
      {
        fetchImpl: async (url, opts) => {
          seenUrl = String(url);
          seenMethod = opts.method;
          seenKey = opts.headers['x-rapidapi-key'];
          seenBody = JSON.parse(opts.body);
          return new Response(
            JSON.stringify({
              title: 'YT Sample',
              download_url: 'https://yt-dl.rapidapi-host.example/file.mp4',
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        },
      }
    );

    assert.equal(seenUrl, `https://${DEFAULT_RAPIDAPI_HOST}/youtube/download`);
    assert.equal(seenMethod, 'POST');
    assert.equal(seenKey, 'test-rapid-key');
    assert.deepEqual(seenBody, {
      url: 'https://www.youtube.com/watch?v=HanBb8FonWs',
      format: '1080p',
    });
    assert.equal(result.source, 'rapidapi-fallback');
    assert.equal(result.items.length, 1);

    // Disabled YouTube flag skips RapidAPI call completely (saves 15 credits)
    let calledWhenDisabled = false;
    const skipped = await tryRapidApiFallback(
      'https://www.youtube.com/watch?v=HanBb8FonWs',
      'youtube',
      { quality: '1080' },
      { RAPIDAPI_KEY: 'test-rapid-key', RAPIDAPI_YOUTUBE_ENABLED: 'false' },
      {
        fetchImpl: async () => {
          calledWhenDisabled = true;
          return new Response('{}', { status: 200 });
        },
      }
    );
    assert.equal(skipped, null);
    assert.equal(calledWhenDisabled, false);
  });
});

describe('RapidAPI last-resort fallback inside /api/fetch-media', () => {
  it('falls back to RapidAPI GET /fetch when Instagram returns a login wall', async () => {
    const calledUrls = [];
    globalThis.fetch = async (url, opts) => {
      const target = String(url);
      calledUrls.push(target);
      if (target.includes(DEFAULT_RAPIDAPI_HOST)) {
        assert.equal(opts.headers['x-rapidapi-key'], 'my-rapid-key');
        return new Response(
          JSON.stringify({
            title: 'Public IG Reel via RapidAPI',
            download_url: 'https://scontent.cdninstagram.com/rapid-reel.mp4',
            thumbnail: 'https://scontent.cdninstagram.com/rapid-thumb.jpg',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      return new Response('<html>Please log in /accounts/login</html>', { status: 403 });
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
      env: { RAPIDAPI_KEY: 'my-rapid-key' },
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.source, 'rapidapi-fallback');
    assert.equal(data.items[0].title, 'Public IG Reel via RapidAPI');
    assert.ok(calledUrls.some((u) => u.includes('/fetch?url=')));
  });

  it('does NOT spend RapidAPI credits if YouTube oEmbed already confirms video is deleted/private', async () => {
    let rapidCalled = false;
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.includes(DEFAULT_RAPIDAPI_HOST)) {
        rapidCalled = true;
        return new Response('{}', { status: 200 });
      }
      if (target.includes('youtube.com/oembed')) {
        return new Response('Not Found', { status: 404 });
      }
      return new Response('<html></html>', { status: 404 });
    };

    const res = await fetchMediaPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.youtube.com/shorts/00000000000',
          platform: 'youtube',
        }),
      }),
      env: { RAPIDAPI_KEY: 'my-rapid-key' },
    });

    assert.equal(res.status, 422);
    assert.equal(rapidCalled, false);
  });

  it('uses RapidAPI as Priority 2 on Instagram/Facebook when YTDLP_API_URLS fails (skipping slow Worker scrape)', async () => {
    const calledUrls = [];
    globalThis.fetch = async (url) => {
      const target = String(url);
      calledUrls.push(target);
      if (target.includes('ytdlp.example')) {
        return new Response(JSON.stringify({ detail: 'Render cold start' }), { status: 503 });
      }
      if (target.includes(DEFAULT_RAPIDAPI_HOST)) {
        return new Response(
          JSON.stringify({
            title: 'Fast Priority-2 IG Story',
            download_url: 'https://scontent.cdninstagram.com/story-p2.mp4',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      throw new Error('Worker direct scrape should not be called when RapidAPI Priority 2 succeeds');
    };

    const res = await fetchMediaPost({
      request: new Request('https://socialstorysaver.com/api/fetch-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: 'https://www.instagram.com/stories/creator/1234567890/',
          platform: 'instagram',
        }),
      }),
      env: {
        YTDLP_API_URLS: 'https://ytdlp.example/extract',
        RAPIDAPI_KEY: 'my-rapid-key',
      },
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.source, 'rapidapi-fallback');
    assert.equal(calledUrls.length, 2);
    assert.ok(calledUrls[0].includes('ytdlp.example'));
    assert.ok(calledUrls[1].includes(DEFAULT_RAPIDAPI_HOST));
  });
});
