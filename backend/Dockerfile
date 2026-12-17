FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=7860 \
    POT_PROVIDER_URL=http://127.0.0.1:4416 \
    DISPLAY=:99

WORKDIR /app

# Install ffmpeg + Node.js for lightweight bgutil PO Token server (no Chromium needed)
# + Google Chrome & Xvfb for the optional Instagram-story Selenium fallback
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg nodejs npm git ca-certificates wget gnupg xvfb \
    && wget -qO- https://dl.google.com/linux/linux_signing_key.pub | gpg --dearmor -o /usr/share/keyrings/google-chrome.gpg \
    && echo "deb [arch=amd64 signed-by=/usr/share/keyrings/google-chrome.gpg] http://dl.google.com/linux/chrome/deb/ stable main" > /etc/apt/sources.list.d/google-chrome.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends google-chrome-stable \
    && google-chrome-stable --version \
    && rm -rf /var/lib/apt/lists/*

# Build bgutil-ytdlp-pot-provider HTTP server (generates fresh YouTube PO Tokens + visitor_data)
RUN git clone --single-branch --depth 1 https://github.com/Brainicism/bgutil-ytdlp-pot-provider.git /opt/bgutil \
    && cd /opt/bgutil/server \
    && npm ci --no-audit --no-fund \
    && npx tsc \
    && npm prune --omit=dev

COPY requirements.txt requirements-fallback.txt ./
RUN pip install --no-cache-dir -r requirements.txt -r requirements-fallback.txt

COPY app.py sss_fallback.py ./

RUN useradd -m -u 1000 appuser \
    && chown -R appuser:appuser /app /opt/bgutil
USER appuser

EXPOSE 7860

# Start lightweight bgutil PO Token server on 127.0.0.1:4416 alongside FastAPI
CMD ["sh", "-c", "(Xvfb :99 -screen 0 1280x800x24 -nolisten tcp &) ; node /opt/bgutil/server/build/main.js --port 4416 & exec uvicorn app:app --host 0.0.0.0 --port ${PORT:-7860}"]
