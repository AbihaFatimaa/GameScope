
from fastapi import FastAPI
from backend.routes.prediction import router as prediction_router

app = FastAPI(
    title="GameScope API",
    description="Video Game Market Intelligence API",
    version="1.0.0"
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
