/**
 * Cloudflare Pages Function: GET /api/tiktok/download?t=<hmac_token>
 *
 * Streams HMAC-signed TikTok CDN video/audio with a 100 MB cap and
 * Content-Disposition: attachment.
 */

import { handleTikTokDownload } from '../../lib/tiktok-fallback.js';

export async function onRequestGet(context) {
  return handleTikTokDownload(context.request, context.env);
}
