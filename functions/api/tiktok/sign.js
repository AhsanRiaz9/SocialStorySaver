/**
 * Cloudflare Pages Function: POST /api/tiktok/sign
 *
 * Validates browser-fetched TikTok CDN URLs from the client-side fallback
 * and returns DownloaderBox-compatible items with signed /api/tiktok/download
 * (or /api/stream) proxy links.
 */

import { handleTikTokSign, handleTikTokSignOptions } from '../../lib/tiktok-fallback.js';

export async function onRequestOptions(context) {
  return handleTikTokSignOptions(context.request, context.env);
}

export async function onRequestPost(context) {
  return handleTikTokSign(context.request, context.env);
}
