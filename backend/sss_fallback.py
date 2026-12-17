"""
Selenium fallback for Instagram stories.

Only used when the primary yt-dlp extraction fails for an Instagram *story* URL.
It drives sssinstagram.com in a real (undetected) Chrome, closes the ad tabs and
returns the direct download URLs. Selenium / undetected_chromedriver are imported
lazily so the backend runs fine without them installed.
"""

from __future__ import annotations

import logging
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from typing import Any
from urllib.parse import urlparse

log = logging.getLogger("uvicorn.error")  # visible in Render logs

SSS_URL = os.getenv("SSS_FALLBACK_SITE", "https://sssinstagram.com/story-saver")
HEADLESS = os.getenv("SSS_FALLBACK_HEADLESS", "false").strip().lower() in ("1", "true", "yes")
PAGE_TIMEOUT = int(os.getenv("SSS_FALLBACK_TIMEOUT_SECONDS", "30"))

# One Chrome instance at a time (heavy + ad tabs make parallel runs unreliable).
_BROWSER_LOCK = threading.Lock()

_STORY_RE = re.compile(r"^/stories/[^/]+/\d+/?", re.IGNORECASE)


def is_instagram_story_url(raw_url: str) -> bool:
    try:
        p = urlparse(raw_url.strip())
    except ValueError:
        return False
    host = (p.hostname or "").lower()
    if not (host == "instagram.com" or host.endswith(".instagram.com")):
        return False
    return bool(_STORY_RE.match(p.path))


def _remove_dir(path: str) -> None:
    """Delete a dir, retrying while Chrome is still releasing file locks (esp. Windows)."""
    for _ in range(10):
        shutil.rmtree(path, ignore_errors=True)
        if not os.path.exists(path):
            return
        time.sleep(0.5)
    log.warning("Could not fully remove temp profile %s", path)


def _close_extra_tabs(driver: Any, main_window: str) -> None:
    for handle in [h for h in driver.window_handles if h != main_window]:
        try:
            driver.switch_to.window(handle)
            driver.close()
        except Exception:
            pass
    driver.switch_to.window(main_window)


def _find_chrome() -> tuple[str | None, int | None]:
    """Locate the Chrome binary and its major version (so uc picks the matching driver)."""
    path = None
    for name in ("google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "chrome"):
        path = shutil.which(name)
        if path:
            break
    if not path:
        return None, None
    try:
        out = subprocess.run([path, "--version"], capture_output=True, text=True, timeout=15).stdout
        m = re.search(r"(\d+)\.\d+\.\d+\.\d+", out)
        return path, int(m.group(1)) if m else None
    except Exception:
        return path, None


def _start_chrome(uc: Any, profile_dir: str) -> Any:
    """Start Chrome; on Linux without a display (or if headed fails) fall back to headless."""
    binary, version = _find_chrome()
    log.info("Chrome binary=%s major_version=%s DISPLAY=%s", binary, version, os.getenv("DISPLAY"))
    is_linux = sys.platform.startswith("linux")

    if HEADLESS or (is_linux and not os.getenv("DISPLAY")):
        modes = [True]
    elif is_linux:
        modes = [False, True]  # headed under Xvfb first, headless if that breaks
    else:
        modes = [False]

    last_exc: Exception | None = None
    for headless in modes:
        options = uc.ChromeOptions()
        if headless:
            options.add_argument("--headless=new")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--disable-gpu")
        options.add_argument("--window-size=1280,800")
        # Low-memory profile (Render free tier = 512 MB). We only read link/img src attributes,
        # so images, extensions and background services are not needed.
        for arg in (
            "--disable-extensions",
            "--disable-background-networking",
            "--disable-default-apps",
            "--disable-sync",
            "--disable-translate",
            "--no-first-run",
            "--mute-audio",
            "--renderer-process-limit=1",
            "--js-flags=--max-old-space-size=128",
        ):
            options.add_argument(arg)
        options.add_experimental_option(
            "prefs",
            {
                "profile.managed_default_content_settings.images": 2,  # don't download images
                "profile.managed_default_content_settings.media_stream": 2,
            },
        )
        try:
            kwargs: dict[str, Any] = {"options": options, "user_data_dir": profile_dir}
            if binary:
                kwargs["browser_executable_path"] = binary
            if version:
                kwargs["version_main"] = version
            return uc.Chrome(**kwargs)
        except Exception as exc:  # noqa: BLE001
            last_exc = exc
            log.error("Chrome start failed (headless=%s): %r", headless, exc)
    raise RuntimeError(f"Could not start Chrome: {last_exc!r}")


def _wait_for_input(driver: Any, WebDriverWait: Any, EC: Any, By: Any) -> Any:
    """Wait for the URL input; on timeout log what the page actually shows (block page? slow load?)."""
    try:
        return WebDriverWait(driver, 30).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "input#input.form__input"))
        )
    except Exception:
        try:
            body = driver.find_element(By.TAG_NAME, "body").text or ""
            body = " ".join(body.split())[:300]
            log.error(
                "SSS input not found. title=%r url=%s ready=%s body=%r",
                driver.title,
                driver.current_url,
                driver.execute_script("return document.readyState"),
                body,
            )
        except Exception as diag_exc:  # noqa: BLE001
            log.error("SSS input not found and diagnostics failed: %r", diag_exc)
        raise


def fetch_story_urls(story_url: str) -> list[dict[str, Any]]:
    """Return [{'url': direct media URL, 'thumbnail': preview URL|None}] for a story. Raises on failure."""
    import undetected_chromedriver as uc
    from selenium.webdriver.common.by import By
    from selenium.webdriver.common.keys import Keys
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.support.ui import WebDriverWait

    with _BROWSER_LOCK:
        # Own temp profile so we can always delete it (Chrome profiles can reach 100+ MB).
        profile_dir = tempfile.mkdtemp(prefix="sss-chrome-")
        try:
            driver = _start_chrome(uc, profile_dir)
        except Exception:
            _remove_dir(profile_dir)
            raise
        try:
            driver.get(SSS_URL)
            main_window = driver.current_window_handle

            input_box = _wait_for_input(driver, WebDriverWait, EC, By)
            input_box.clear()
            input_box.send_keys(story_url + Keys.RETURN)

            # Ads open in new tabs: close them as soon as they appear, keep the main tab.
            def _results_ready(d: Any) -> Any:
                _close_extra_tabs(d, main_window)
                buttons = d.find_elements(By.CSS_SELECTOR, "a.download-btn")
                return buttons if any(b.get_attribute("href") for b in buttons) else False

            buttons = WebDriverWait(driver, PAGE_TIMEOUT, poll_frequency=1).until(_results_ready)

            # For each download button, grab the preview <img> from the nearest ancestor that has one.
            # Only the remote URL string is kept in memory (nothing is downloaded or written to disk).
            find_thumb_js = """
                let el = arguments[0];
                while (el && el !== document.body) {
                    const img = el.querySelector('.media-content__image');
                    if (img && img.src) return img.src;
                    el = el.parentElement;
                }
                return null;
            """
            fallback_thumbs = [
                i.get_attribute("src")
                for i in driver.find_elements(By.CSS_SELECTOR, ".media-content__image")
            ]

            results: list[dict[str, Any]] = []
            seen: set[str] = set()
            for idx, b in enumerate(buttons):
                href = (b.get_attribute("href") or "").strip()
                if not href.startswith("http") or href in seen:
                    continue
                seen.add(href)
                thumb = driver.execute_script(find_thumb_js, b)
                if not thumb and idx < len(fallback_thumbs):
                    thumb = fallback_thumbs[idx]
                results.append({"url": href, "thumbnail": thumb or None})
            _close_extra_tabs(driver, main_window)
            return results
        finally:
            try:
                driver.quit()
            except Exception:
                pass
            _remove_dir(profile_dir)


def media_type_for(url: str) -> tuple[str, str]:
    """Guess (media_type, ext) from a CDN URL."""
    path = urlparse(url).path.lower()
    for ext in ("jpg", "jpeg", "png", "webp"):
        if path.endswith(f".{ext}"):
            return "image", ext
    return "video", "mp4"
