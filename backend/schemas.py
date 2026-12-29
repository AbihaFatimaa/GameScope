
from pydantic import BaseModel, Field


class GamePredictionRequest(BaseModel):
    Platform: str = Field(..., min_length=1)
    Year_of_Release: int = Field(..., ge=1970, le=2030)
    Genre: str = Field(..., min_length=1)
    Publisher: str = Field(..., min_length=1)
    Developer: str = Field(..., min_length=1)
    Rating: str = Field(..., min_length=1)


class GamePredictionResponse(BaseModel):
    predicted_global_sales: float
    unit: str = "million units"
