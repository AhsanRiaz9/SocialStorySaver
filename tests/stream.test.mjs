import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  getRefererForHost,
  isAllowedCdnHost,
  onRequestGet,
  sanitizeFilename,
} from '../functions/api/stream.js';

const ORIGINAL_FETCH = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = ORIGINAL_FETCH;
});

describe('Cloudflare Worker zero-copy /api/stream endpoint', () => {
  it('allows only whitelisted social media CDN hosts', () => {
    assert.equal(isAllowedCdnHost('video.flhe41-1.fna.fbcdn.net'), true);
    assert.equal(isAllowedCdnHost('scontent.cdninstagram.com'), true);
    assert.equal(isAllowedCdnHost('v16-webapp-prime.tiktok.com'), true);
    assert.equal(isAllowedCdnHost('rr2---sn-abc.googlevideo.com'), true);
    assert.equal(isAllowedCdnHost('cf-st.sc-cdn.net'), true);

    assert.equal(isAllowedCdnHost('127.0.0.1'), false);
    assert.equal(isAllowedCdnHost('169.254.169.254'), false);
    assert.equal(isAllowedCdnHost('evil.com'), false);
  });

  it('sanitizes attachment filenames and detects platform Referer', () => {
    assert.equal(sanitizeFilename('My Cool Video! #1', 'mp4'), 'My-Cool-Video-1.mp4');
    assert.equal(sanitizeFilename('clip.m4a', 'mp4'), 'clip.m4a');
    assert.equal(getRefererForHost('v16.tiktokcdn.com'), 'https://www.tiktok.com/');
    assert.equal(getRefererForHost('video.xx.fbcdn.net'), 'https://www.facebook.com/');
  });

  it('rejects missing URL, non-HTTPS URL, and disallowed CDN hosts', async () => {
    const missing = await onRequestGet({
      request: new Request('https://socialstorysaver.com/api/stream'),
    });
    assert.equal(missing.status, 400);

    const httpOnly = await onRequestGet({
      request: new Request(
        'https://socialstorysaver.com/api/stream?url=http://video.xx.fbcdn.net/a.mp4'
      ),
    });
    assert.equal(httpOnly.status, 400);

    const blocked = await onRequestGet({
      request: new Request(
        'https://socialstorysaver.com/api/stream?url=https://evil.example.com/a.mp4'
      ),
    });
    assert.equal(blocked.status, 403);
  });

  it('streams upstream ReadableStream with Content-Disposition: attachment', async () => {
    const payload = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]);
    let seenReferer = null;

    globalThis.fetch = async (_url, opts) => {
      seenReferer = opts.headers.get('Referer');
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(payload);
          controller.close();
        },
      });
      return new Response(stream, {
        status: 200,
        headers: {
          'Content-Type': 'video/mp4',
          'Content-Length': String(payload.byteLength),
        },
      });
    };

    const res = await onRequestGet({
      request: new Request(
        'https://socialstorysaver.com/api/stream?url=https%3A%2F%2Fvideo.xx.fbcdn.net%2Fsample.mp4&filename=sss-reel.mp4'
      ),
    });

    assert.equal(res.status, 200);
    assert.equal(seenReferer, 'https://www.facebook.com/');
    assert.equal(res.headers.get('Content-Type'), 'video/mp4');
    assert.equal(
      res.headers.get('Content-Disposition'),
      'attachment; filename="sss-reel.mp4"'
    );
    const bytes = new Uint8Array(await res.arrayBuffer());
    assert.deepEqual(bytes, payload);
  });
});
