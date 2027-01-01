FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install curl for downloading the trained model
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements.txt backend/requirements.txt

# CPU-only PyTorch keeps the image much smaller
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu
RUN pip install --no-cache-dir -r backend/requirements.txt

# Download the embedding model at build time, not on the first question
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')"

# Copy backend source code
COPY backend/ backend/

# Copy cleaned dataset
COPY data/processed/vgsales_cleaned.csv data/processed/vgsales_cleaned.csv

# Download trained model from GitHub Release
RUN mkdir -p backend/models && \
    curl -fL \
    https://github.com/AbihaFatimaa/GameScope/releases/download/model-v1/random_forest_model.pkl \
    -o backend/models/random_forest_model.pkl && \
    test -s backend/models/random_forest_model.pkl

# Render provides PORT automatically
EXPOSE 10000

CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-10000}"]