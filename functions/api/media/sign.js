/**
 * Cloudflare Pages Function: POST /api/media/sign
 *
 * Validates browser-fetched CDN URLs for Instagram, Facebook, YouTube, Snapchat,
 * and TikTok client-side fallbacks and returns DownloaderBox items with signed
 * /api/stream links.
 */

import { handleMediaSign, handleMediaSignOptions } from '../../lib/media-fallback.js';

export async function onRequestOptions(context) {
  return handleMediaSignOptions(context.request, context.env);
}

export async function onRequestPost(context) {
  return handleMediaSign(context.request, context.env);
}
