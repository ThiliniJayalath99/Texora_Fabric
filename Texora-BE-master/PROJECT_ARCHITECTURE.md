# Project Architecture: Texora Backend API

## 1. Overview
The Texora Backend API is a Python-based application built with FastAPI, designed to provide user authentication, profile management, fabric recommendations, feedback collection, AI-driven insights, and weather information. It leverages a relational database (SQLite by default), machine learning models, and external AI/weather APIs.

## 2. Core Components

*   **FastAPI Application (`app/main.py`):**
    *   The central entry point for the API.
    *   Defines and manages all API routes (authentication, user profiles, recommendations, feedback, AI agent, weather).
    *   Handles CORS (Cross-Origin Resource Sharing).
    *   Initializes the database and the `MLRecommender`.

*   **Database (`app/db.py`, `app/models.py`):**
    *   `app/db.py`: Configures the SQLAlchemy engine and `SessionLocal` for database connections. Provides `get_db` dependency for FastAPI routes.
    *   `app/models.py`: Defines the SQLAlchemy ORM models (`User`, `Feedback`) that map to database tables, establishing the application's data schema.

*   **Data Validation & Serialization (`app/schemas.py`):**
    *   Uses Pydantic models to define the structure and validation rules for incoming request bodies and outgoing API responses (e.g., `UserCreate`, `RecommendationIn`, `FabricOut`).

*   **Security & Authentication (`app/security.py`):**
    *   Manages user authentication processes, including password hashing (bcrypt), JWT (JSON Web Token) creation, and token verification.
    *   Provides `get_current_user` dependency for protecting API routes.

*   **Configuration (`app/config.py`):**
    *   Manages application settings and environment variables (e.g., `DATABASE_URL`, `SECRET_KEY`, `ACCESS_TOKEN_EXPIRE_MINUTES`) using `pydantic-settings`.

*   **Machine Learning Recommendation Engine (`app/recs/model.py`):**
    *   Contains the `MLRecommender` class.
    *   Loads fabric data from `data/fabrics_rich.csv`.
    *   Trains an XGBoost regression model to predict fabric scores based on various features.
    *   Provides the `recommend` method to generate fabric recommendations considering garment type, user preferences, and climate conditions.
    *   Includes an `evaluate_model` method for assessing model performance using MSE, RMSE, MAE, and R-squared.

*   **AI Agent (`app/aiAgent.py`):**
    *   Integrates with Google Generative AI (Gemini Pro).
    *   Provides an `aiAgent` function to analyze input data and generate AI-driven recommendations.

*   **External API Integrations (`app/api/weather.py`, `app/lib/weather.py`):**
    *   `app/api/weather.py`: Defines an API router for weather-related endpoints.
    *   `app/lib/weather.py`: Contains the `fetch_weather` function, which uses `httpx` to interact with the OpenWeatherMap API.

*   **Data Storage (`data/fabrics_rich.csv`):**
    *   A CSV file serving as the dataset for the fabric recommendation model.

## 3. Data Flow and Interactions

The application follows a typical client-server architecture with RESTful API endpoints.

*   **Authentication Flow:**
    1.  Client sends `POST /api/auth/register` or `POST /api/auth/login` with user credentials.
    2.  `app/main.py` handles the request, calling `app/security.py` for password hashing/verification and JWT generation.
    3.  User data is stored/retrieved via `app/db.py` and `app/models.py`.
    4.  For login, a JWT access token is returned to the client.

*   **Protected Route Access:**
    1.  Client includes the JWT access token in the `Authorization` header for protected routes (e.g., `/api/users/me`, `/api/recommendations`).
    2.  FastAPI's `Depends(get_current_user)` (from `app/security.py`) validates the token and retrieves the `User` object.

*   **Recommendation Flow:**
    1.  Client sends `POST /api/recommendations` with `garment_type`, `preferences`, and `climate` data.
    2.  `app/main.py` calls `recommender.recommend` (from `app/recs/model.py`).
    3.  The `MLRecommender` processes the input, filters fabrics, injects climate data, applies preferences, predicts ML scores, blends scores, and returns ranked fabric recommendations.

*   **Feedback Flow:**
    1.  Client sends `POST /api/feedback` with feedback details.
    2.  `app/main.py` stores the feedback in the database via `app/db.py` and `app/models.py`.

*   **AI Agent Flow:**
    1.  Client sends `POST /api/ai-agent` with `card_data`.
    2.  `app/main.py` calls `aiAgent` (from `app/aiAgent.py`).
    3.  `aiAgent` interacts with Google Generative AI to process the data and return a recommendation.

*   **Weather Data Flow:**
    1.  Client sends `GET /api/weather/current` with `lat` and `lon`.
    2.  `app/main.py` routes the request to `app/api/weather.py`, which calls `fetch_weather` (from `app/lib/weather.py`).
    3.  `fetch_weather` makes an HTTP request to the OpenWeatherMap API and returns the weather data.

## 4. Technologies Used

*   **Web Framework:** FastAPI
*   **Database ORM:** SQLAlchemy
*   **Database:** SQLite (default, configurable via `DATABASE_URL`)
*   **Authentication:** JWT (JSON Web Tokens), `passlib` (bcrypt for password hashing), `python-jose`
*   **Machine Learning:** `xgboost`, `scikit-learn` (for data preprocessing and model evaluation)
*   **AI Integration:** Google Generative AI (via `google-generativeai` library)
*   **HTTP Client:** `httpx` (for asynchronous HTTP requests to external APIs)
*   **Data Manipulation:** `pandas`
*   **Data Validation:** `pydantic`
*   **Environment Management:** `pydantic-settings`
*   **ASGI Server:** Uvicorn

## 5. Deployment

*   **Containerization:** A `Dockerfile` is provided for building a Docker image of the application, ensuring consistent environments.
*   **Execution:** The application is designed to be run using Uvicorn, typically via `uvicorn_run.py` or `run.py`.
