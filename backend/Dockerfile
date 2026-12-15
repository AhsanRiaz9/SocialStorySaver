FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=7860 \
    POT_PROVIDER_URL=http://127.0.0.1:4416

WORKDIR /app

# Install ffmpeg + Node.js for lightweight bgutil PO Token server (no Chromium needed)
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg nodejs npm git ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Build bgutil-ytdlp-pot-provider HTTP server (generates fresh YouTube PO Tokens + visitor_data)
RUN git clone --single-branch --depth 1 https://github.com/Brainicism/bgutil-ytdlp-pot-provider.git /opt/bgutil \
    && cd /opt/bgutil/server \
    && npm ci --no-audit --no-fund \
    && npx tsc \
    && npm prune --omit=dev

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .

RUN useradd -m -u 1000 appuser \
    && chown -R appuser:appuser /app /opt/bgutil
USER appuser

EXPOSE 7860

# Start lightweight bgutil PO Token server on 127.0.0.1:4416 alongside FastAPI
CMD ["sh", "-c", "node /opt/bgutil/server/build/main.js --port 4416 & exec uvicorn app:app --host 0.0.0.0 --port ${PORT:-7860}"]
