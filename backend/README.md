# SocialStorySaver Self-Hosted Extractor (`yt-dlp` + FastAPI)

Run your own **100% free** extraction backend without paying for third-party APIs like RapidAPI.

---

## Option 1: Deploy Free on HuggingFace Spaces (Recommended, \$0/month)

1. Create a free account on [Hugging Face](https://huggingface.co/) -> **New Space**.
2. Choose **Docker** as the Space SDK (Blank template) and set visibility to **Public** (or Private with an `X-API-Key`).
3. Upload the 3 files inside `backend/`:
   - `app.py`
   - `requirements.txt`
   - `Dockerfile`
4. In Space **Settings -> Variables and secrets**, add a secret:
   - `YTDLP_API_KEY`: `<your-random-secret-token>`
5. Once built, copy your Space's direct endpoint URL:
   `https://<your-username>-<space-name>.hf.space/extract`
6. In **Cloudflare Pages -> Settings -> Environment Variables**, add:
   - `YTDLP_API_URL=https://<your-username>-<space-name>.hf.space/extract`
   - `YTDLP_API_KEY=<your-random-secret-token>`

---

## Option 2: Run Locally with Python

```bash
cd backend
pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 7860
```

Then in `.dev.vars` (in the project root):

```env
YTDLP_API_URL=http://127.0.0.1:7860/extract
DEMO_MODE=false
```

And run `npm run pages:dev` in the project root to test the full UI + Cloudflare Function + `yt-dlp` flow locally.

---

## Option 3: Run with Docker / Oracle Cloud Free Tier

```bash
cd backend
docker build -t sss-extractor .
docker run -d -p 7860:7860 -e YTDLP_API_KEY=change-me sss-extractor
```
