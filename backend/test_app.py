import asyncio
import unittest
from fastapi import BackgroundTasks, HTTPException
import app as backend_app


class BackendUnitTests(unittest.TestCase):
    def test_normalize_ext(self):
        self.assertEqual(backend_app._normalize_ext("mp4"), "mp4")
        self.assertEqual(backend_app._normalize_ext(".m4a"), "m4a")
        self.assertEqual(backend_app._normalize_ext("irzxsoy"), "mp4")
        self.assertEqual(backend_app._normalize_ext(""), "mp4")
        self.assertEqual(backend_app._normalize_ext("unknown", default="m4a"), "m4a")

    def test_effective_resolution(self):
        # Portrait 1080x1920 YouTube Short should report 1080p, not 1920p
        self.assertEqual(backend_app._effective_resolution({"width": 1080, "height": 1920}), 1080)
        # Landscape 1920x1080 video should report 1080p
        self.assertEqual(backend_app._effective_resolution({"width": 1920, "height": 1080}), 1080)
        self.assertEqual(backend_app._effective_resolution({"height": 720}), 720)
        self.assertEqual(backend_app._effective_resolution({}), 0)

    def test_is_direct_http_format(self):
        self.assertTrue(
            backend_app._is_direct_http_format(
                {"url": "https://cdn.example.com/v.mp4", "protocol": "https"}
            )
        )
        self.assertFalse(
            backend_app._is_direct_http_format(
                {"url": "https://cdn.example.com/playlist.m3u8", "protocol": "m3u8_native"}
            )
        )
        self.assertFalse(
            backend_app._is_direct_http_format(
                {"url": "https://cdn.example.com/v.m3u8?token=1", "protocol": "https"}
            )
        )
        self.assertFalse(
            backend_app._is_direct_http_format(
                {"url": "https://cdn.example.com/manifest.mpd?sig=abc", "protocol": "https"}
            )
        )

    def test_pick_variants_progressive_instagram_mp4(self):
        info = {
            "title": "Sample Reel",
            "formats": [
                {
                    "format_id": "1",
                    "url": "https://scontent.cdninstagram.com/v/reel.mp4",
                    "ext": "mp4",
                    "protocol": "https",
                    "width": 720,
                    "height": 1280,
                    "vcodec": None,
                    "acodec": None,
                },
                {
                    "format_id": "2",
                    "url": "https://scontent.cdninstagram.com/v/audio.m4a",
                    "ext": "m4a",
                    "protocol": "https",
                    "vcodec": "none",
                    "acodec": "mp4a.40.2",
                    "abr": 128,
                },
            ],
        }
        variants = backend_app._pick_variants(info, False, "http://127.0.0.1:7860", None)
        self.assertTrue(any(v["type"] == "video" and "MP4" in v["label"] for v in variants))
        self.assertTrue(any(v["type"] == "audio" for v in variants))

    def test_health_and_ticket_not_found(self):
        res = asyncio.run(backend_app.health())
        self.assertEqual(res.get("ok"), True)

        class _DummyRequest:
            base_url = "http://127.0.0.1:7860/"
            async def is_disconnected(self):
                return False

        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(
                backend_app.stream_download(
                    "nonexistent-ticket-id-12345", _DummyRequest(), BackgroundTasks()
                )
            )
        self.assertEqual(ctx.exception.status_code, 404)

    def test_friendly_extract_error_strips_raw_ytdlp_cli(self):
        ig_err = backend_app._friendly_extract_error(
            "ERROR: [Instagram] DZHtmivjBBn: Instagram sent an empty media response. Use --cookies-from-browser"
        )
        self.assertNotIn("--cookies", ig_err)
        self.assertIn("Instagram", ig_err)

        yt_err = backend_app._friendly_extract_error(
            "ERROR: [youtube] RQ87eBCnK-Q: Sign in to confirm you're not a bot. Use --cookies"
        )
        self.assertNotIn("--cookies", yt_err)
        self.assertIn("YouTube", yt_err)

    def test_youtube_po_token_opts_and_detection(self):
        self.assertTrue(backend_app._is_youtube_url("https://www.youtube.com/shorts/RQ87eBCnK-Q"))
        self.assertTrue(backend_app._is_youtube_url("https://youtu.be/HoF46gHQb4Y"))
        self.assertFalse(backend_app._is_youtube_url("https://www.instagram.com/reel/DLU_pe9P9dc/"))

        yt_opts = backend_app._build_ydl_opts("https://www.youtube.com/shorts/RQ87eBCnK-Q")
        self.assertIn("extractor_args", yt_opts)
        self.assertIn("youtubepot-bgutilhttp", yt_opts["extractor_args"])
        self.assertEqual(yt_opts.get("sleep_interval_requests"), 1)

        ig_opts = backend_app._build_ydl_opts("https://www.instagram.com/reel/DLU_pe9P9dc/")
        self.assertNotIn("extractor_args", ig_opts)

    def test_concurrency_semaphore_limits_are_bounded(self):
        self.assertGreaterEqual(backend_app.MAX_CONCURRENT_EXTRACTS, 1)
        self.assertGreaterEqual(backend_app.MAX_CONCURRENT_MUX, 1)
        self.assertGreater(backend_app.SEMAPHORE_WAIT_TIMEOUT_SECONDS, 0)

    def test_extract_returns_503_when_concurrency_saturated(self):
        orig_timeout = backend_app.SEMAPHORE_WAIT_TIMEOUT_SECONDS
        orig_get_sem = backend_app._get_loop_semaphore

        class _DummyRequest:
            base_url = "http://127.0.0.1:7860/"
            async def is_disconnected(self):
                return False

        try:
            backend_app.SEMAPHORE_WAIT_TIMEOUT_SECONDS = 0.01
            backend_app._get_loop_semaphore = lambda name, limit: asyncio.Semaphore(0)
            payload = backend_app.ExtractRequest(url="https://www.instagram.com/reel/DLU_pe9P9dc/")
            with self.assertRaises(HTTPException) as ctx:
                asyncio.run(backend_app.extract_media(payload, _DummyRequest(), None))
            self.assertEqual(ctx.exception.status_code, 503)
            self.assertIn("busy", str(ctx.exception.detail).lower())
        finally:
            backend_app.SEMAPHORE_WAIT_TIMEOUT_SECONDS = orig_timeout
            backend_app._get_loop_semaphore = orig_get_sem


if __name__ == "__main__":
    unittest.main()
