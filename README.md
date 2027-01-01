# GameScope — Video Game Market Intelligence

An interactive data-driven platform for analyzing video game market trends through historical sales analytics, machine learning, and an AI-powered research assistant.

## 1. Problem Statement

The video game industry generates extensive sales data across platforms, genres, publishers, and regions. Extracting meaningful market insights from this data can be challenging.

GameScope addresses this problem by providing an integrated platform to explore historical sales, compare games, analyze regional preferences, estimate global sales, and retrieve dataset-related insights through an AI-powered assistant.

## 2. Dataset

**Source:** [Video Game Sales with Ratings — Kaggle](https://www.kaggle.com/datasets/rush4ratio/video-game-sales-with-ratings)

The dataset contains historical video game sales, platform information, genres, publishers, developers, critic scores, user scores, and regional sales.

**Cleaned dataset statistics:**

| Metric | Value |
|---|---:|
| Records | 16,717 |
| Unique game titles | 11,562 |
| Features | 16 |
| Platforms | 31 |
| Genres | 12 |
| Total global sales | 8,917.88 million units |

## 3. Features

- **Overview Dashboard:** KPIs, charts, and market statistics.
- **Game Explorer:** Search and filter games by genre, platform, publisher, and year.
- **Game Comparison:** Compare game sales and other attributes.
- **Regional Insights:** Explore regional sales and genre preferences.
- **Sales Prediction:** Estimate global sales using a Random Forest regression model.
- **AI Research Assistant:** Ask natural-language questions using a Retrieval-Augmented Generation (RAG) pipeline.
- **Source References:** View retrieved documents supporting AI responses.
### **Theme Customization**

GameScope offers three visual themes to personalize the dashboard experience:

- **Obsidian Crimson (Default):** A sleek, dark interface with vibrant crimson accents.
- **Inferno:** A bold, fiery theme featuring a dark background with orange and grey accents.
- **Pastel Aurora:** A soft, modern theme with a light background and pastel purple and blue accents.

Users can switch between themes to customize the dashboard's appearance while retaining the same functionality and data.
## 4. Technology Stack

| Component | Technologies |
|---|---|
| Data Processing | Python, Pandas, NumPy |
| Data Visualization | Matplotlib, Seaborn, Recharts |
| Machine Learning | Scikit-learn |
| AI / RAG | LangChain, FAISS, Hugging Face Embeddings, Groq |
| Backend | FastAPI, Uvicorn |
| Frontend | React, Vite |
| Containerization | Docker |
| Deployment | Vercel, Railway |

## 5. Data Analysis and Machine Learning

### Exploratory Data Analysis

Data cleaning and exploratory analysis were performed using Pandas, NumPy, Matplotlib, and Seaborn.

Analysis includes:
- Missing values, duplicates, and data quality.
- Sales distributions, skewness, and outliers.
- Sales trends over time.
- Genre, platform, and publisher performance.
- Top-selling games.
- Regional sales and genre preferences.
- Relationships between ratings and sales.

### Machine Learning

A **Random Forest Regressor** estimates global sales using:

- Platform
- Year of Release
- Genre
- Publisher
- Developer
- Rating

**Target:** Global Sales.

A log-transformed model was selected for the application.

| Evaluation Metric | Result |
|---|---:|
| MAE | 0.4135 |
| RMSE | 1.0631 |
| R² Score | 0.2743 |

A separate chronological evaluation using a 2011 cutoff produced an MAE of 0.4819 and an R² score of 0.0123.

Predictions are estimates based on historical patterns, not guaranteed future sales.

## 6. AI Research Assistant — RAG Architecture

The assistant uses project reference documents and dataset information to generate context-grounded responses.

**Pipeline:**

1. Load reference documents.
2. Split documents into smaller chunks.
3. Generate embeddings using Hugging Face `sentence-transformers/all-MiniLM-L6-v2`.
4. Store and retrieve relevant vectors using FAISS.
5. Pass retrieved context to a Groq-powered language model through LangChain.
6. Generate an answer with source references.

**Technologies:** LangChain, FAISS, Hugging Face Embeddings, Groq.

## 7. Application Architecture

```text
                  USER
                    |
                    v
             React + Vite
                Frontend
                    |
                HTTP API
                    |
                    v
              FastAPI Backend
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Analytics  Prediction  RAG
          |         |         |
          v         v         v
       Cleaned   Random     LangChain
       Dataset   Forest        |
                 Model         v
                          Hugging Face
                           Embeddings
                                |
                                v
                              FAISS
                                |
                                v
                             Groq LLM
```

## 8. Project Structure

```text
GameScope/
├── backend/
│   ├── main.py
│   ├── services/
│   ├── rag/
│   └── models/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── data/
│   └── processed/
├── notebooks/
│   ├── 01_data_understanding.ipynb
│   ├── 02_data_cleaning.ipynb
│   ├── 03_exploratory_data_analysis.ipynb
│   └── 04_machine_learning.ipynb
├── documents/
├── docs/
│   └── images/
├── Dockerfile
├── .dockerignore
├── .env.example
├── requirements.txt
└── README.md
```

## 9. Setup and Installation

### Prerequisites

- Python 3.12
- Node.js and npm
- Git
- Docker Desktop (optional, for containerized execution)

### Clone the Repository

```bash
git clone https://github.com/AbihaFatimaa/GameScope.git
cd GameScope
```

### Backend Setup

Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r backend/requirements.txt
```

Create a root `.env` file using `.env.example` and configure:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_groq_model_name
FRONTEND_URL=http://localhost:5173
BACKEND_HOST=127.0.0.1
BACKEND_PORT=8000
```

Start the backend:

```powershell
uvicorn backend.main:app --reload
```

Backend: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Frontend: `http://localhost:5173`

## 10. API Documentation

The backend provides REST API endpoints through FastAPI.

| Endpoint | Method | Description |
|---|---|---|
| `/` | GET | API welcome |
| `/health` | GET | Health check |
| `/analytics/kpis` | GET | Dashboard statistics |
| `/analytics/regional-sales` | GET | Regional sales |
| `/analytics/top-games` | GET | Top-selling games |
| `/analytics/top-publishers` | GET | Publisher performance |
| `/analytics/sales-trends` | GET | Historical sales trends |
| `/analytics/genre-performance` | GET | Genre analysis |
| `/analytics/platform-performance` | GET | Platform analysis |
| `/analytics/games` | GET | Search and filter games |
| `/analytics/compare` | GET | Compare games |
| `/analytics/filter-options` | GET | Available filter values |
| `/analytics/regional-preferences` | GET | Regional genre preferences |
| `/predict` | POST | Estimate global sales |
| `/rag/ask` | POST | Ask the AI assistant |

### Prediction Request

`POST /predict`

```json
{
  "Platform": "PS4",
  "Year_of_Release": 2015,
  "Genre": "Action",
  "Publisher": "Sony Computer Entertainment",
  "Developer": "Rockstar North",
  "Rating": "M"
}
```

Example response:

```json
{
  "predicted_global_sales": 2.188,
  "unit": "million units"
}
```

### RAG Request

`POST /rag/ask`

```json
{
  "question": "Which genre has the highest global sales?"
}
```

The response includes the generated answer and retrieved source references.

Interactive endpoint documentation is available at `/docs`.

## 11. Docker

Build the backend image from the project root:

```powershell
docker build -t gamescope-backend .
```

Run the container:

```powershell
docker run -d --name gamescope-api -p 8000:10000 --env-file .env gamescope-backend
```

Verify the container:

```powershell
docker ps
```

Health check: `http://localhost:8000/health`

View logs:

```powershell
docker logs gamescope-api
```

## 12. Deployment

| Component | Platform |
|---|---|
| React Frontend | Vercel |
| FastAPI Backend | Railway |

The frontend is configured with the backend URL through the `VITE_API_BASE_URL` environment variable.

The backend uses the root Dockerfile and Railway environment variables, including `GROQ_API_KEY`, `GROQ_MODEL`, and `FRONTEND_URL`.

**Live Application:** https://game-scope-nu.vercel.app/

**Backend API:** https://gamescope-production-f609511a.up.railway.app/

**API Documentation:** https://gamescope-production-f609511a.up.railway.app/docs

## 13. Application Screenshots

### Overview Dashboard
![GameScope Dashboard](docs/images/dashboard.png)

### Game Explorer
![Game Explorer](docs/images/game-explorer.png)

### Compare Games
![Compare Games](docs/images/compare-games.png)

### Regional Insights
![Regional Insights](docs/images/regional-insights.png)

### Sales Prediction
![Sales Prediction](docs/images/sales-prediction.png)

### AI Research Assistant
![AI Research Assistant](docs/images/research-assistant.png)

### Inferno Theme
![GameScope Inferno Theme](docs/images/inferno.png)

## License

See [LICENSE](LICENSE).

---

**Developed as an Introduction to Data Science semester project.**
