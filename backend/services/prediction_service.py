
import joblib
import numpy as np
import pandas as pd
from pathlib import Path

MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "models"
    / "random_forest_model.pkl"
)

# Load model once
model = joblib.load(MODEL_PATH)

FEATURES = [
    "Platform",
    "Year_of_Release",
    "Genre",
    "Publisher",
    "Developer",
    "Rating"
]


def predict_global_sales(game_data: dict) -> float:
    """
    Predict global video game sales in millions.
    """

    # Convert input dictionary into a DataFrame
    input_df = pd.DataFrame([game_data], columns=FEATURES)

    # Predict in log-transformed scale
    prediction = model.predict(input_df)[0]

    # Convert back to original sales scale
    prediction = np.expm1(prediction)

    # Prevent negative predictions
    prediction = max(float(prediction), 0.0)

    return round(prediction, 3)
