# SocialStorySaver (SSS)

> **Live Site:** https://socialstorysaver.com/ &bull; **85 Static Pages** &bull; **7 Languages (EN, ES, PT, DE, HI, UR, AR)** &bull; **20 Creator Guides** &bull; **44 Automated Tests**

An ultra-fast, zero-pop-up, browser-based **all-in-one social media video and story downloader** built on **Astro** and **Cloudflare Pages** with automated GitHub Actions CI/CD.

Designed for 100/100 Core Web Vitals, clean AdSense-ready UX, programmatic multi-platform SEO silos, AI/LLM search discoverability (`/llms.txt` + `/llms-full.txt`), and zero monthly hosting cost.

---

## Key Features & Competitive Edge

- **Zero Pop-Ups & Clean UX**: No pop-unders, forced redirects, or heavy ad scripts—maximizing dwell time and search rankings.
- **Multi-Platform Silo Architecture**: Dedicated tool landing pages under a single authoritative domain:
  - `/` — All-in-One Social Media Video & Story Downloader
  - `/instagram-story-saver` — Instagram Stories, Highlights (by URL or public `@username`), & Reels
  - `/tiktok-video-downloader` — Watermark-free TikTok MP4 & MP3 Audio Downloader
  - `/facebook-video-downloader` — Public Facebook Videos, Reels & Stories (HD/1080p)
  - `/snapchat-story-saver` — Public Snapchat Stories & Spotlight Videos (by URL or public `@username`)
  - `/youtube-shorts-downloader` — YouTube Shorts to MP4 / Audio Downloader
- **Zero-Cost Serverless Architecture**:
  - **Frontend**: Astro static site generation (SSG) + minimal interactive islands for maximum speed.
  - **CDN & Hosting**: Cloudflare Pages (unlimited bandwidth & static requests on the free tier).
  - **Backend API**: Cloudflare Pages Functions (`functions/api/fetch-media.js`) running natively on Cloudflare Workers with **Edge Cache (`caches.default`, 10-min TTL)**, direct public extraction, optional `YTDLP_API_URLS` / `COBALT_API_URL` failover, and **direct upstream CDN download URLs** (never proxying/streaming large video files through Workers).
- **SEO & Structured Data Built-In**:
  - Automatic `sitemap.xml` via `@astrojs/sitemap` and `robots.txt`.
  - Dynamic `WebApplication`, `FAQPage`, and `Article` JSON-LD schemas on tool and blog pages.
  - Astro Content Collections (`src/content/blog/`) for fast Markdown-to-HTML informational blog clusters.
- **AdSense & Legal Ready**: Includes dedicated Privacy Policy, Terms of Service, DMCA / Copyright Policy, and Contact pages.

---

## Tech Stack (Zero Monthly Cost)

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | [Astro](https://astro.build/) | Static HTML generation, SEO metadata, Content Collections |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | Lightweight utility CSS with zero runtime overhead |
| **Hosting & CDN** | [Cloudflare Pages](https://pages.cloudflare.com/) | Global edge CDN, unlimited static bandwidth |
| **Serverless API** | Cloudflare Pages Functions | `/api/fetch-media` endpoint (`100,000` free requests/day) |
| **Media Extraction** | Cobalt API / RapidAPI / Self-hosted `yt-dlp` | Pluggable upstream extractor returning direct media URLs |
| **Sitemaps** | `@astrojs/sitemap` | Automatic XML sitemap generation at build time |

---

## Project Structure

```text
social-story-saver/
├── backend/                       # Self-hosted yt-dlp FastAPI extractor (Zero paid APIs)
│   ├── app.py                     # FastAPI /extract & /health endpoints
│   ├── Dockerfile                 # Ready for HuggingFace Spaces (port 7860) / Docker
│   ├── README.md                  # Free deployment guide (HuggingFace Spaces / Oracle / Local)
│   └── requirements.txt
├── docs/
│   └── BLUEPRINT.md               # Complete SEO, Competitor, Growth & Architecture Blueprint
├── functions/
│   └── api/
│       ├── fetch-media.js         # Cloudflare Pages Function (extraction & Edge Cache)
│       └── stream.js              # Zero-copy ReadableStream attachment proxy (<128MB RAM safe)
├── public/
│   ├── images/                    # Branded PNG visual guide & OG preview cards
│   ├── favicon.svg                # Brand icon
│   └── robots.txt                 # Search engine crawl directives & sitemap pointers
├── src/
│   ├── components/
│   │   ├── AdSlot.astro           # Fixed-height CLS-safe AdSense container
│   │   ├── BrandLogo.astro        # Custom gradient story-ring SVG logo + wordmark
│   │   ├── DeviceGuides.astro     # iPhone Safari, Android Chrome & PC/Mac guides
│   │   ├── DownloaderBox.astro    # Platform tabs, clipboard Paste, skeleton & preview cards
│   │   ├── FaqSection.astro       # Accessible FAQ accordion
│   │   ├── FeaturesGrid.astro     # Platform benefits & trust highlights
│   │   ├── Footer.astro           # Site navigation, tool silos & legal links
│   │   ├── Header.astro           # Sticky navbar, language selector & dark-mode toggle
│   │   ├── HowToSteps.astro       # 3-step visual usage guide
│   │   ├── SeoContentSection.astro # Structured target-keyword feature grid
│   │   └── VisualGuideFigure.astro # Google Images-ready visual preview figure
│   ├── content/
│   │   └── blog/                  # Markdown SEO articles (Astro Content Collections)
│   │       ├── clean-ssstik-sssinstagram-alternative-without-popups.md
│   │       └── download-instagram-stories-without-them-knowing.md
│   ├── content.config.ts          # Content collection schema validation
│   ├── layouts/
│   │   └── MainLayout.astro       # Base shell, Google Fonts, dark mode, SEO & toast
│   ├── pages/
│   │   ├── index.astro            # Homepage (Story Saver & All-in-One Downloader)
│   │   ├── image-sitemap.xml.ts   # Google Image Sitemap generator (/image-sitemap.xml)
│   │   ├── instagram-story-saver.astro
│   │   ├── instagram-story-viewer.astro
│   │   ├── instagram-highlights-downloader.astro
│   │   ├── instagram-reels-downloader.astro
│   │   ├── tiktok-video-downloader.astro
│   │   ├── facebook-video-downloader.astro
│   │   ├── snapchat-story-saver.astro
│   │   ├── youtube-shorts-downloader.astro
│   │   ├── privacy-policy.astro
│   │   ├── terms-of-service.astro
│   │   ├── dmca.astro
│   │   ├── contact.astro
│   │   └── blog/
│   │       ├── index.astro        # Blog hub page
│   │       └── [...slug].astro    # Dynamic blog post renderer
│   ├── styles/
│   │   └── global.css             # Tailwind v4 theme tokens & dark mode variant
│   └── utils/
│       └── schema.ts              # WebApplication & FAQPage JSON-LD builder
├── .dev.vars.example              # Local Cloudflare Pages Function secrets template
├── .gitignore
├── astro.config.mjs               # Astro + Sitemap + Tailwind configuration
├── package.json
├── wrangler.toml                  # Cloudflare Pages configuration
└── README.md
```

---

## Quick Start (Local Development)

### 1. Install Dependencies
Requires **Node.js 20+** (tested on Node 24).

```bash
npm install
```

### 2. Configure Environment Variables
Copy the example environment file for local Cloudflare Functions testing:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` to configure your extraction provider:
- **Cobalt API** (`COBALT_API_URL`, optional `COBALT_API_KEY`) — ideal open-source extractor for TikTok, Instagram, YouTube Shorts, and X.
- **RapidAPI Fallback** (`RAPIDAPI_KEY`, `RAPIDAPI_HOST`) — optional fallback or username-based story fetcher.
- **Custom `yt-dlp` Backend** (`YTDLP_API_URL`, `YTDLP_API_KEY`) — optional HuggingFace Spaces / Oracle Cloud Free Tier Docker backend.

> **Note:** Without upstream API keys configured, `/api/fetch-media` validates requests cleanly and returns a helpful configuration status message (or demo response if `DEMO_MODE=true` is set locally for UI testing).

### 3. Run Astro Dev Server
For frontend, SEO pages, and blog development:

```bash
npm run dev
```

### 4. Test Full Stack (Astro + Cloudflare Pages Functions)
To test both the built Astro site and `/api/fetch-media` locally with Wrangler:

```bash
npm run build
npx wrangler pages dev dist
```

### 5. Run Automated Tests
Run unit, integration, and built-SEO/sitemap tests:

```bash
npm test
```

---

## Deploying to Cloudflare Pages (Free Tier)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial SocialStorySaver Astro + Cloudflare starter"
   git branch -M main
   git remote add origin https://github.com/<your-username>/social-story-saver.git
   git push -u origin main
   ```
2. **Connect in Cloudflare Dashboard**:
   - Go to **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
   - Select your repository.
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. **Add Environment Variables / Secrets** in Cloudflare Pages Settings -> **Environment Variables**:
   - `COBALT_API_URL` (e.g. your self-hosted or authorized Cobalt instance URL)
   - `COBALT_API_KEY` (if required by the instance)
   - `RAPIDAPI_KEY` / `RAPIDAPI_HOST` (optional)
   - `ALLOWED_ORIGIN` (e.g. `https://socialstorysaver.com`)
4. **Update Site URL**:
   - Update `site` in `astro.config.mjs` and `public/robots.txt` with your production domain so `sitemap-index.xml` and canonical tags point to the live domain.
5. **Post-Deploy SEO Setup**:
   - Verify domain in **Google Search Console** and **Bing Webmaster Tools**.
   - Submit `https://<your-domain>/sitemap-index.xml`.

---

## Important Cloudflare Architecture Rules

1. **Never proxy/stream video binaries through Cloudflare Workers/Pages Functions.** Doing so can exhaust the 10ms–30ms CPU time limit on the free tier. Always return the direct upstream `.mp4` / `.mp3` CDN URL to the client browser.
2. **Validate & Whitelist Allowed Social Domains** inside `functions/api/fetch-media.js` to prevent SSRF or open-proxy abuse.
3. **Keep Pages Static-First**: Tool landing pages and blog posts compile to static HTML (`output: 'static'`), so Cloudflare serves them directly from edge cache while only `/api/fetch-media` invokes a serverless function.

---

## Roadmap

- [x] Core Astro + Tailwind + Cloudflare Pages starter architecture
- [x] 6 core SEO tool landing pages (`/`, Instagram, TikTok, Facebook, Snapchat, YouTube Shorts)
- [x] `WebApplication` & `FAQPage` JSON-LD structured data
- [x] AdSense-ready legal pages (Privacy Policy, Terms, DMCA, Contact)
- [x] Blog Content Collection + initial SEO article
- [ ] Connect production Cobalt / RapidAPI / `yt-dlp` extraction credentials
- [ ] Publish remaining 6 launch blog posts from `docs/BLUEPRINT.md`
- [ ] Add multi-language subdirectories (`/es/`, `/pt/`, `/ar/`, `/id/`, `/hi/`)
- [ ] Submit to AlternativeTo, Product Hunt, SaaSHub, and SourceForge
- [ ] Build companion Chrome Web Store extension

---

## Legal & Compliance Notice

SocialStorySaver is designed strictly for downloading **publicly available** content for personal, offline viewing and fair-use archiving. Users are responsible for respecting intellectual property rights and platform terms. See `src/pages/dmca.astro` and `src/pages/terms-of-service.astro` for full policy templates.
