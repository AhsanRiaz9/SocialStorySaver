"""
SocialStorySaver Self-Hosted Media Extraction API (yt-dlp + FastAPI).

Deployable for free on Render, Oracle Cloud Free Tier, or any Docker/Python host.
Extracts direct HTTP media streams, filters out raw m3u8/dash playlists,
remuxes video-only DASH streams (e.g. YouTube Shorts 1080p H.264 + AAC) via
ffmpeg when needed, and streams downloads with Content-Disposition: attachment.
"""

from __future__ import annotations

import asyncio
import concurrent.futures
import hmac
import logging
import os
import re
import secrets
import shutil
import subprocess
import tempfile
import threading
import time
from typing import Any
from urllib.parse import urlparse, parse_qs
from urllib.request import urlopen as std_urlopen

from fastapi import BackgroundTasks, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel, Field
import yt_dlp

from sss_fallback import fetch_story_urls, is_instagram_story_url, media_type_for

logger = logging.getLogger("uvicorn.error")  # shows up in Render logs

ALLOWED_DOMAINS = (
    "instagram.com",
    "instagr.am",
    "tiktok.com",
    "facebook.com",
    "fb.watch",
    "fb.com",
    "snapchat.com",
    "youtube.com",
    "youtu.be",
)

API_KEY = os.getenv("YTDLP_API_KEY", "").strip()
COOKIES_FILE = os.getenv("YTDLP_COOKIES_FILE", "").strip()
ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "*").strip() or "*"
PUBLIC_BASE_URL = os.getenv("PUBLIC_BASE_URL", "").strip().rstrip("/")
POT_PROVIDER_URL = os.getenv("POT_PROVIDER_URL", "http://127.0.0.1:4416").strip().rstrip("/")
YT_MIN_INTERVAL_SECONDS = float(os.getenv("YT_MIN_INTERVAL_SECONDS", "2.0"))
MAX_CONCURRENT_EXTRACTS = max(1, int(os.getenv("MAX_CONCURRENT_EXTRACTS", "4")))
MAX_CONCURRENT_MUX = max(1, int(os.getenv("MAX_CONCURRENT_MUX", "2")))
SEMAPHORE_WAIT_TIMEOUT_SECONDS = float(os.getenv("SEMAPHORE_WAIT_TIMEOUT_SECONDS", "15.0"))
HAS_FFMPEG = bool(shutil.which("ffmpeg"))
# Optional Selenium fallback for Instagram stories (needs Chrome + undetected-chromedriver).
SSS_FALLBACK_ENABLED = os.getenv("SSS_FALLBACK_ENABLED", "false").strip().lower() in ("1", "true", "yes")

TICKET_TTL_SECONDS = 900
MAX_TICKETS = 500
_DOWNLOAD_TICKETS: dict[str, dict[str, Any]] = {}

EXTRACT_CACHE_TTL_SECONDS = 600
MAX_CACHE_ENTRIES = 200
_EXTRACT_CACHE: dict[tuple[str, bool], tuple[float, list[dict[str, Any]]]] = {}
_YT_RATE_LOCK = threading.Lock()
_YT_LAST_REQUEST_TS = 0.0
_LOOP_SEMAPHORES: dict[tuple[int, str], asyncio.Semaphore] = {}


def _get_loop_semaphore(name: str, limit: int) -> asyncio.Semaphore:
    """Return an asyncio.Semaphore bound to the current running event loop."""
    loop = asyncio.get_running_loop()
    key = (id(loop), name)
    sem = _LOOP_SEMAPHORES.get(key)
    if sem is None:
        if len(_LOOP_SEMAPHORES) > 16:
            _LOOP_SEMAPHORES.clear()
        sem = asyncio.Semaphore(limit)
        _LOOP_SEMAPHORES[key] = sem
    return sem

app = FastAPI(title="SocialStorySaver Extractor", version="1.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[ALLOWED_ORIGIN] if ALLOWED_ORIGIN != "*" else ["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)


class ExtractRequest(BaseModel):
    url: str = Field(..., min_length=8, max_length=2048)
    quality: str = Field(default="1080")
    audioOnly: bool = Field(default=False)


def _is_allowed_url(raw_url: str) -> bool:
    try:
        parsed = urlparse(raw_url.strip())
    except ValueError:
        return False

    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return False

    host = parsed.hostname.lower()
    return any(host == d or host.endswith(f".{d}") for d in ALLOWED_DOMAINS)


def _is_direct_http_format(fmt: dict[str, Any]) -> bool:
    proto = (fmt.get("protocol") or "https").lower()
    url = str(fmt.get("url") or "")
    if proto not in ("http", "https") or not url:
        return False
    try:
        path = urlparse(url).path.lower()
        if path.endswith((".m3u8", ".mpd")):
            return False
    except Exception:
        return False
    return True


def _effective_resolution(fmt: dict[str, Any]) -> int:
    """Return short-edge pixel resolution so 1080x1920 portrait Shorts count as 1080p."""
    w = fmt.get("width")
    h = fmt.get("height")
    if isinstance(w, (int, float)) and isinstance(h, (int, float)) and w > 0 and h > 0:
        return int(min(w, h))
    if isinstance(h, (int, float)) and h > 0:
        return int(h)
    if isinstance(w, (int, float)) and w > 0:
        return int(w)
    return 0


def _codec_rank(fmt: dict[str, Any]) -> int:
    """Prefer universal H.264 (avc1) over VP9/AV1 for maximum device compatibility."""
    vc = (fmt.get("vcodec") or "").lower()
    if "avc" in vc or "h264" in vc:
        return 3
    if not vc:
        return 2
    if "vp9" in vc or "vp09" in vc:
        return 1
    return 0


def _format_duration(seconds: Any) -> str | None:
    if not isinstance(seconds, (int, float)) or seconds <= 0:
        return None
    total = int(seconds)
    mins, secs = divmod(total, 60)
    hours, mins = divmod(mins, 60)
    if hours:
        return f"{hours}:{mins:02d}:{secs:02d}"
    return f"{mins}:{secs:02d}"


KNOWN_MEDIA_EXTS = {"mp4", "webm", "mov", "m4a", "mp3", "ogg", "opus", "jpg", "jpeg", "png", "webp"}


def _normalize_ext(raw_ext: Any, default: str = "mp4") -> str:
    clean = re.sub(r"[^a-z0-9]", "", str(raw_ext or "").lower())
    return clean if clean in KNOWN_MEDIA_EXTS else default


def _safe_filename(title: str, ext: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", title or "socialstorysaver").strip("-")
    slug = (slug[:48] or "socialstorysaver").lower()
    clean_ext = _normalize_ext(ext, "mp4")
    return f"sss-{slug}.{clean_ext}"


def _purge_expired_tickets() -> None:
    now = time.time()
    expired = [k for k, v in _DOWNLOAD_TICKETS.items() if now - v["created_at"] > TICKET_TTL_SECONDS]
    for k in expired:
        _DOWNLOAD_TICKETS.pop(k, None)
    while len(_DOWNLOAD_TICKETS) >= MAX_TICKETS:
        oldest_key = next(iter(_DOWNLOAD_TICKETS))
        _DOWNLOAD_TICKETS.pop(oldest_key, None)


def _register_ticket(
    media_url: str,
    http_headers: dict[str, Any] | None,
    cookiejar: Any,
    filename: str,
    content_type: str,
    base_url: str,
    audio_url: str | None = None,
) -> str:
    _purge_expired_tickets()
    ticket_id = secrets.token_urlsafe(18)
    headers: dict[str, str] = {}
    if isinstance(http_headers, dict):
        for k, v in http_headers.items():
            if isinstance(k, str) and isinstance(v, str):
                headers[k] = v

    _DOWNLOAD_TICKETS[ticket_id] = {
        "url": media_url,
        "audio_url": audio_url,
        "headers": headers,
        "cookiejar": cookiejar,
        "filename": filename,
        "content_type": content_type,
        "created_at": time.time(),
    }
    return f"{base_url}/download/{ticket_id}"


def _pick_best_audio(formats: list[dict[str, Any]]) -> dict[str, Any] | None:
    audio_streams = [
        f
        for f in formats
        if _is_direct_http_format(f)
        and f.get("vcodec") == "none"
        and f.get("acodec") not in (None, "none")
    ]
    audio_streams.sort(
        key=lambda f: (
            1 if f.get("ext") == "m4a" else 0,
            0 if "-drc" in str(f.get("format_id") or "") else 1,
            f.get("abr") or f.get("tbr") or 0,
        ),
        reverse=True,
    )
    return audio_streams[0] if audio_streams else None


def _pick_variants(
    info: dict[str, Any], audio_only: bool, base_url: str, cookiejar: Any
) -> list[dict[str, Any]]:
    formats = info.get("formats") or []
    title = info.get("title") or "socialstorysaver"
    variants: list[dict[str, Any]] = []
    seen_keys: set[tuple[str, str | None]] = set()

    best_audio = _pick_best_audio(formats)

    def make_variant(
        label: str,
        quality: str,
        media_type: str,
        fmt: dict[str, Any],
        ext: str,
        audio_fmt: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        mime = (
            "audio/mp4"
            if media_type == "audio" and ext == "m4a"
            else "audio/mpeg"
            if media_type == "audio"
            else "image/jpeg"
            if media_type == "image"
            else "video/mp4"
        )
        proxy_url = _register_ticket(
            media_url=fmt["url"],
            audio_url=audio_fmt["url"] if audio_fmt else None,
            http_headers=fmt.get("http_headers") or info.get("http_headers"),
            cookiejar=cookiejar,
            filename=_safe_filename(title, ext),
            content_type=mime,
            base_url=base_url,
        )
        return {
            "label": label,
            "quality": quality,
            "type": media_type,
            "url": proxy_url,
            "directSave": True,
        }

    # 1. Progressive MP4 streams (video + audio together)
    progressive_mp4 = [
        f
        for f in formats
        if _is_direct_http_format(f)
        and f.get("ext") == "mp4"
        and f.get("vcodec") != "none"
        and f.get("acodec") != "none"
    ]
    progressive_mp4.sort(
        key=lambda f: (_effective_resolution(f), _codec_rank(f), f.get("tbr") or 0),
        reverse=True,
    )

    if not audio_only:
        if progressive_mp4:
            hd = next(
                (f for f in progressive_mp4 if 0 < _effective_resolution(f) <= 1080),
                None,
            ) or progressive_mp4[0]
            res = _effective_resolution(hd)
            variants.append(
                make_variant(
                    label=f"Download HD ({res}p MP4)" if res else "Download HD (MP4)",
                    quality=f"{res}p" if res else "HD",
                    media_type="video",
                    fmt=hd,
                    ext="mp4",
                )
            )
            seen_keys.add((hd["url"], None))

            sd = next(
                (
                    f
                    for f in progressive_mp4
                    if (f["url"], None) not in seen_keys and _effective_resolution(f) <= 720
                ),
                None,
            )
            if sd:
                res_sd = _effective_resolution(sd)
                variants.append(
                    make_variant(
                        label=f"Download SD ({res_sd}p)" if res_sd else "Download Alternative (MP4)",
                        quality=f"{res_sd}p" if res_sd else "MP4",
                        media_type="video",
                        fmt=sd,
                        ext="mp4",
                    )
                )
                seen_keys.add((sd["url"], None))
        else:
            # 2. Video-only DASH MP4s (e.g. YouTube Shorts) -> remux with best_audio via ffmpeg
            video_only = [
                f
                for f in formats
                if _is_direct_http_format(f)
                and f.get("ext") == "mp4"
                and f.get("vcodec") not in (None, "none")
            ]
            video_only.sort(
                key=lambda f: (_codec_rank(f), _effective_resolution(f), f.get("tbr") or 0),
                reverse=True,
            )
            # Prefer H.264 (rank 3) streams for universal playback
            h264_only = [f for f in video_only if _codec_rank(f) >= 2]
            pool = h264_only if h264_only else video_only

            mux_audio = best_audio if (HAS_FFMPEG and best_audio) else None

            hd = next(
                (f for f in pool if 0 < _effective_resolution(f) <= 1080),
                None,
            ) or (pool[0] if pool else None)
            if hd:
                res = _effective_resolution(hd)
                variants.append(
                    make_variant(
                        label=f"Download HD ({res}p MP4)" if res else "Download HD (MP4)",
                        quality=f"{res}p" if res else "HD",
                        media_type="video",
                        fmt=hd,
                        ext="mp4",
                        audio_fmt=mux_audio,
                    )
                )
                seen_keys.add((hd["url"], mux_audio["url"] if mux_audio else None))

            sd = next(
                (
                    f
                    for f in pool
                    if (f["url"], mux_audio["url"] if mux_audio else None) not in seen_keys
                    and 0 < _effective_resolution(f) <= 720
                ),
                None,
            )
            if sd:
                res_sd = _effective_resolution(sd)
                variants.append(
                    make_variant(
                        label=f"Download SD ({res_sd}p)",
                        quality=f"{res_sd}p",
                        media_type="video",
                        fmt=sd,
                        ext="mp4",
                        audio_fmt=mux_audio,
                    )
                )
                seen_keys.add((sd["url"], mux_audio["url"] if mux_audio else None))

    if best_audio and (best_audio["url"], None) not in seen_keys:
        ext = (best_audio.get("ext") or "m4a").lower()
        variants.append(
            make_variant(
                label=f"Extract Audio ({ext.upper()})",
                quality=ext.upper(),
                media_type="audio",
                fmt=best_audio,
                ext=ext,
            )
        )
        seen_keys.add((best_audio["url"], None))

    if not variants and _is_direct_http_format(info):
        ext = _normalize_ext(info.get("ext"), "mp4")
        is_img = ext in ("jpg", "jpeg", "png", "webp")
        variants.append(
            make_variant(
                label="Download Photo (HD)" if is_img else f"Download HD ({ext.upper()})",
                quality="Original" if is_img else "HD",
                media_type="image" if is_img else "video",
                fmt=info,
                ext=ext,
            )
        )

    return variants


def _normalize_entry(
    entry: dict[str, Any], audio_only: bool, base_url: str, cookiejar: Any
) -> dict[str, Any] | None:
    variants = _pick_variants(entry, audio_only, base_url, cookiejar)
    if not variants:
        return None

    primary = variants[0]
    return {
        "title": entry.get("title") or "SocialStorySaver Media",
        "mediaType": primary["type"],
        "quality": primary["quality"],
        "duration": _format_duration(entry.get("duration")),
        "thumbnail": entry.get("thumbnail"),
        "downloadUrl": primary["url"],
        "variants": variants,
    }


def _is_youtube_url(url: str) -> bool:
    try:
        host = (urlparse(url).hostname or "").lower()
    except Exception:
        return False
    return host in ("youtube.com", "youtu.be") or host.endswith(".youtube.com")


def _check_pot_provider() -> bool:
    if not POT_PROVIDER_URL:
        return False
    try:
        with std_urlopen(f"{POT_PROVIDER_URL}/ping", timeout=1.5) as resp:
            return resp.status == 200
    except Exception:
        return False


def _pace_youtube_request() -> None:
    global _YT_LAST_REQUEST_TS
    if YT_MIN_INTERVAL_SECONDS <= 0:
        return
    with _YT_RATE_LOCK:
        now = time.monotonic()
        elapsed = now - _YT_LAST_REQUEST_TS
        if _YT_LAST_REQUEST_TS > 0 and elapsed < YT_MIN_INTERVAL_SECONDS:
            time.sleep(YT_MIN_INTERVAL_SECONDS - elapsed)
        _YT_LAST_REQUEST_TS = time.monotonic()


def _build_ydl_opts(url: str) -> dict[str, Any]:
    ydl_opts: dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "extract_flat": False,
        "socket_timeout": 15,
    }
    if COOKIES_FILE and os.path.exists(COOKIES_FILE):
        ydl_opts["cookiefile"] = COOKIES_FILE

    if _is_youtube_url(url):
        ydl_opts["sleep_interval_requests"] = 1
        extractor_args: dict[str, Any] = {
            "youtube": {
                "player_client": ["mweb", "web"],
            },
        }
        if POT_PROVIDER_URL:
            extractor_args["youtubepot-bgutilhttp"] = {
                "base_url": [POT_PROVIDER_URL],
            }
        ydl_opts["extractor_args"] = extractor_args

    return ydl_opts


def _extract_sync(url: str, audio_only: bool, base_url: str) -> list[dict[str, Any]]:
    cache_key = (url, bool(audio_only))
    now = time.time()
    cached = _EXTRACT_CACHE.get(cache_key)
    if cached and (now - cached[0]) < EXTRACT_CACHE_TTL_SECONDS:
        return cached[1]

    if _is_youtube_url(url):
        _pace_youtube_request()

    ydl_opts = _build_ydl_opts(url)

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)
        cookiejar = ydl.cookiejar

    if not info:
        return []

    raw_entries = info.get("entries") or [info]
    items: list[dict[str, Any]] = []
    for entry in raw_entries[:10]:
        if not isinstance(entry, dict):
            continue
        normalized = _normalize_entry(entry, audio_only, base_url, cookiejar)
        if normalized:
            items.append(normalized)

    if items:
        if len(_EXTRACT_CACHE) >= MAX_CACHE_ENTRIES:
            _EXTRACT_CACHE.pop(next(iter(_EXTRACT_CACHE)), None)
        _EXTRACT_CACHE[cache_key] = (now, items)

    return items


def _sss_fallback_sync(url: str, base_url: str) -> list[dict[str, Any]]:
    """Selenium fallback (sssinstagram.com) for Instagram stories when yt-dlp fails."""
    scraped = fetch_story_urls(url)
    items: list[dict[str, Any]] = []
    for idx, entry in enumerate(scraped[:10], start=1):
        media_url = entry["url"]
        thumbnail = entry.get("thumbnail")
        media_type, ext = media_type_for(media_url)
        mime = "image/jpeg" if media_type == "image" else "video/mp4"
        title = f"instagram-story-{idx}"
        proxy_url = _register_ticket(
            media_url=media_url,
            http_headers={"User-Agent": "Mozilla/5.0"},
            cookiejar=None,
            filename=_safe_filename(title, ext),
            content_type=mime,
            base_url=base_url,
        )
        label = "Download Photo (HD)" if media_type == "image" else "Download HD (MP4)"
        quality = "Original" if media_type == "image" else "HD"
        items.append(
            {
                "title": "Instagram Story",
                "mediaType": media_type,
                "quality": quality,
                "duration": None,
                "thumbnail": thumbnail,  # remote URL only; browser loads it directly, nothing stored here
                "downloadUrl": proxy_url,
                "variants": [
                    {
                        "label": label,
                        "quality": quality,
                        "type": media_type,
                        "url": proxy_url,
                        "directSave": True,
                    }
                ],
            }
        )
    return items


@app.get("/health")
async def health() -> dict[str, Any]:
    return {
        "ok": True,
        "engine": "yt-dlp",
        "ffmpeg": HAS_FFMPEG,
        "pot_provider": _check_pot_provider(),
    }


def _friendly_extract_error(raw_msg: str) -> str:
    msg = (raw_msg or "").lower()
    if "empty media response" in msg or ("instagram" in msg and ("login" in msg or "cookies" in msg)):
        return (
            "This Instagram post is private, age-restricted, photo-only, or requires login. "
            "Only publicly accessible Instagram Reels and videos can be downloaded."
        )
    if "confirm you’re not a bot" in msg or "confirm you're not a bot" in msg or ("youtube" in msg and "cookies" in msg):
        return (
            "YouTube temporarily rate-limited this request. Please verify the Short is public and try again shortly."
        )
    if "private" in msg or "login" in msg or "cookies" in msg or "restricted" in msg:
        return (
            "This link is private, restricted, or requires logging in. "
            "SocialStorySaver only supports publicly accessible posts."
        )
    if "unavailable" in msg or "not found" in msg or "404" in msg or "removed" in msg:
        return "This video or story is no longer available, expired, or was deleted."
    return "Could not extract downloadable public media from this link. Please verify the URL is public and try again."


@app.post("/extract")
async def extract_media(
    payload: ExtractRequest,
    request: Request,
    x_api_key: str | None = Header(default=None),
) -> dict[str, Any]:
    if API_KEY:
        if not x_api_key or not hmac.compare_digest(x_api_key, API_KEY):
            raise HTTPException(status_code=401, detail="Invalid or missing X-API-Key.")

    if not _is_allowed_url(payload.url):
        raise HTTPException(
            status_code=400,
            detail="Unsupported domain. Only public Instagram, TikTok, Facebook, Snapchat, and YouTube links are allowed.",
        )

    base_url = PUBLIC_BASE_URL or str(request.base_url).rstrip("/")

    sem = _get_loop_semaphore("extract", MAX_CONCURRENT_EXTRACTS)
    try:
        await asyncio.wait_for(sem.acquire(), timeout=SEMAPHORE_WAIT_TIMEOUT_SECONDS)
    except asyncio.TimeoutError as exc:
        raise HTTPException(
            status_code=503,
            detail="Server is currently busy processing other downloads. Please try again in a few seconds.",
        ) from exc

    try:
        if await request.is_disconnected():
            raise HTTPException(status_code=499, detail="Client disconnected.")

        target_url = payload.url.strip()
        items: list[dict[str, Any]] = []
        primary_exc: Exception | None = None
        try:
            items = await asyncio.to_thread(
                _extract_sync, target_url, payload.audioOnly, base_url
            )
        except Exception as exc:  # noqa: BLE001 - decide below whether to fall back
            primary_exc = exc

        # Fallback ONLY when the primary extractor failed/returned nothing for an Instagram story.
        if not items and is_instagram_story_url(target_url):
            if not SSS_FALLBACK_ENABLED:
                logger.warning("IG story fallback skipped: SSS_FALLBACK_ENABLED is not true")
            else:
                try:
                    logger.info("yt-dlp failed for IG story, trying Selenium fallback")
                    items = await asyncio.to_thread(_sss_fallback_sync, target_url, base_url)
                    logger.info("Selenium fallback returned %d item(s)", len(items))
                except Exception:  # noqa: BLE001 - keep the original error below
                    logger.exception("Selenium fallback failed")
                    items = []
        elif not items and "instagram.com" in target_url:
            logger.info("IG URL is not a /stories/ link, fallback not applicable: %s", target_url)

        if not items and primary_exc is not None:
            raise primary_exc
    except HTTPException:
        raise
    except yt_dlp.utils.DownloadError as exc:
        raise HTTPException(
            status_code=422,
            detail=_friendly_extract_error(str(exc)),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Upstream media extraction failed.",
        ) from exc
    finally:
        sem.release()

    if not items:
        raise HTTPException(
            status_code=404,
            detail="No downloadable public media formats were found for this URL.",
        )

    return {"ok": True, "items": items}


def _cleanup_file(path: str) -> None:
    try:
        if os.path.exists(path):
            os.remove(path)
    except OSError:
        pass


def _download_stream_to_file(
    url: str, headers: dict[str, str], cookiejar: Any, dest_path: str
) -> None:
    """Download a direct HTTP stream using thread-safe parallel Range connections."""
    qs = parse_qs(urlparse(url).query)
    clen_vals = qs.get("clen") or []
    total_size = int(clen_vals[0]) if clen_vals and clen_vals[0].isdigit() else 0
    chunk_size = 1024 * 1024
    workers = 4

    if total_size > chunk_size:
        ranges = [
            (start, min(start + chunk_size - 1, total_size - 1))
            for start in range(0, total_size, chunk_size)
        ]
        write_lock = threading.Lock()

        with open(dest_path, "wb") as out_fh:
            out_fh.truncate(total_size)

            def fetch_range(rng: tuple[int, int]) -> None:
                start, end = rng
                req_headers = {**headers, "Range": f"bytes={start}-{end}"}
                last_exc: Exception | None = None
                for attempt in range(5):
                    try:
                        # Fresh YoutubeDL per thread without sharing mutable cookiejar across threads
                        worker_ydl = yt_dlp.YoutubeDL({"quiet": True, "no_warnings": True})
                        resp = worker_ydl.urlopen(
                            yt_dlp.networking.Request(url, headers=req_headers)
                        )
                        try:
                            data = resp.read()
                        finally:
                            resp.close()
                        with write_lock:
                            out_fh.seek(start)
                            out_fh.write(data)
                        return
                    except Exception as exc:
                        last_exc = exc
                        time.sleep(0.6 * (attempt + 1))
                raise last_exc if last_exc else RuntimeError("Chunk download failed")

            with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
                for fut in [pool.submit(fetch_range, r) for r in ranges]:
                    fut.result()
        return

    ydl = yt_dlp.YoutubeDL({"quiet": True, "no_warnings": True})
    if cookiejar is not None:
        ydl.cookiejar = cookiejar
    resp = ydl.urlopen(yt_dlp.networking.Request(url, headers=headers))
    try:
        with open(dest_path, "wb") as fh:
            while True:
                buf = resp.read(65536)
                if not buf:
                    break
                fh.write(buf)
    finally:
        resp.close()


@app.get("/download/{ticket_id}")
async def stream_download(
    ticket_id: str, request: Request, background_tasks: BackgroundTasks
):
    _purge_expired_tickets()
    ticket = _DOWNLOAD_TICKETS.get(ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Download link expired. Please fetch the video again.")

    # Download DASH video + audio in parallel and mux locally via ffmpeg (-c copy)
    if ticket.get("audio_url") and HAS_FFMPEG:
        mux_sem = _get_loop_semaphore("mux", MAX_CONCURRENT_MUX)
        try:
            await asyncio.wait_for(mux_sem.acquire(), timeout=SEMAPHORE_WAIT_TIMEOUT_SECONDS)
        except asyncio.TimeoutError as exc:
            raise HTTPException(
                status_code=503,
                detail="Server is busy preparing HD downloads. Please try again in a few seconds.",
            ) from exc

        fd_v, tmp_v = tempfile.mkstemp(prefix="sss-v-", suffix=".mp4")
        fd_a, tmp_a = tempfile.mkstemp(prefix="sss-a-", suffix=".m4a")
        fd_out, tmp_out = tempfile.mkstemp(prefix="sss-out-", suffix=".mp4")
        os.close(fd_v)
        os.close(fd_a)
        os.close(fd_out)

        try:
            if await request.is_disconnected():
                _cleanup_file(tmp_out)
                raise HTTPException(status_code=499, detail="Client disconnected.")

            def _fetch_dash_pair() -> None:
                with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
                    fv = pool.submit(
                        _download_stream_to_file,
                        ticket["url"],
                        ticket["headers"],
                        ticket.get("cookiejar"),
                        tmp_v,
                    )
                    fa = pool.submit(
                        _download_stream_to_file,
                        ticket["audio_url"],
                        ticket["headers"],
                        ticket.get("cookiejar"),
                        tmp_a,
                    )
                    fv.result()
                    fa.result()

            await asyncio.to_thread(_fetch_dash_pair)

            if await request.is_disconnected():
                _cleanup_file(tmp_out)
                raise HTTPException(status_code=499, detail="Client disconnected.")

            cmd = [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-i",
                tmp_v,
                "-i",
                tmp_a,
                "-c",
                "copy",
                "-movflags",
                "+faststart",
                tmp_out,
            ]
            result = await asyncio.to_thread(
                subprocess.run, cmd, capture_output=True, text=True, timeout=30
            )
            if (
                result.returncode != 0
                or not os.path.exists(tmp_out)
                or os.path.getsize(tmp_out) == 0
            ):
                raise HTTPException(status_code=502, detail="Failed to mux video and audio streams.")
        except HTTPException:
            _cleanup_file(tmp_out)
            raise
        except Exception as exc:
            _cleanup_file(tmp_out)
            raise HTTPException(status_code=502, detail="Failed to prepare video download.") from exc
        finally:
            _cleanup_file(tmp_v)
            _cleanup_file(tmp_a)
            mux_sem.release()

        background_tasks.add_task(_cleanup_file, tmp_out)
        return FileResponse(
            path=tmp_out,
            media_type="video/mp4",
            filename=ticket["filename"],
            headers={"Cache-Control": "no-store"},
        )

    ydl = yt_dlp.YoutubeDL({"quiet": True, "no_warnings": True})
    if ticket.get("cookiejar") is not None:
        ydl.cookiejar = ticket["cookiejar"]

    try:
        upstream = await asyncio.to_thread(
            ydl.urlopen,
            yt_dlp.networking.Request(ticket["url"], headers=ticket["headers"]),
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Failed to stream media from upstream CDN.") from exc

    content_type = upstream.headers.get("Content-Type") or ticket["content_type"]
    content_length = upstream.headers.get("Content-Length")

    def iter_chunks():
        try:
            while True:
                chunk = upstream.read(65536)
                if not chunk:
                    break
                yield chunk
        finally:
            upstream.close()

    resp_headers = {
        "Content-Disposition": f'attachment; filename="{ticket["filename"]}"',
        "Cache-Control": "no-store",
    }
    if content_length:
        resp_headers["Content-Length"] = content_length

    return StreamingResponse(iter_chunks(), media_type=content_type, headers=resp_headers)
