import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routes.analytics import router as analytics_router
from backend.routes.prediction import router as prediction_router
from backend.routes.rag import router as rag_router


app = FastAPI(
    title="GameScope API",
    description="Video Game Market Intelligence API",
    version="1.0.0"
)

# Allowed local frontend origins
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Add production frontend URL(s) from Railway
frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    origins.extend(
        url.strip()
        for url in frontend_url.split(",")
        if url.strip()
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,

    # Allow GameScope's production and preview Vercel domains
    allow_origin_regex=(
        r"https://game-scope(?:-[a-z0-9]+)?(?:-abiha7)?\.vercel\.app"
    ),

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to GameScope API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(prediction_router)
app.include_router(analytics_router)
app.include_router(rag_router)