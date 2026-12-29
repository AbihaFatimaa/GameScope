
from fastapi import APIRouter

from backend.schemas import (
    GamePredictionRequest,
    GamePredictionResponse
)

from backend.services.prediction_service import predict_global_sales


router = APIRouter()


@router.post(
    "/predict",
    response_model=GamePredictionResponse
)
def predict_game(request: GamePredictionRequest):

    game_data = request.model_dump()

    prediction = predict_global_sales(game_data)

    return GamePredictionResponse(
        predicted_global_sales=prediction
    )
