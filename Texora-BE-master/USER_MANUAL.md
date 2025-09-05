# User Manual: Texora Backend API

This manual provides instructions on how to interact with the Texora Backend API. The API allows users to manage their accounts, get fabric recommendations, provide feedback, interact with an AI agent, and retrieve weather information.

## 1. Prerequisites

Before interacting with the API, ensure you have:

*   A client application capable of making HTTP requests (e.g., a web browser, Postman, `curl`, or a custom frontend application).
*   For local development/testing, Python 3.11 and the dependencies listed in `requirements.txt` installed.
*   An `.env` file configured with the necessary environment variables, especially `OPENWEATHER_API_KEY` for weather functionality and `SECRET_KEY` for authentication.

## 2. Authentication

Most API endpoints require authentication. The process involves registering and then logging in to obtain an access token.

### 2.1. Register a New User

*   **Endpoint:** `POST /api/auth/register`
*   **Description:** Creates a new user account.
*   **Request Body (JSON):**
    ```json
    {
      "email": "user@example.com",
      "name": "John Doe",
      "password": "your_secure_password",
      "age": 30,          // Optional
      "gender": "Male"    // Optional
    }
    ```
*   **Success Response (200 OK):** Returns the created user's public information.
    ```json
    {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe",
      "age": 30,
      "gender": "Male",
      "preferences": {}
    }
    ```
*   **Error Responses:**
    *   `400 Bad Request`: If the email is already registered or input is invalid.

### 2.2. Log In and Obtain Access Token

*   **Endpoint:** `POST /api/auth/login`
*   **Description:** Authenticates a user and returns an access token.
*   **Request Body (JSON):**
    ```json
    {
      "email": "user@example.com",
      "password": "your_secure_password"
    }
    ```
*   **Success Response (200 OK):**
    ```json
    {
      "access_token": "eyJ...",
      "token_type": "bearer"
    }
    ```
*   **Error Responses:**
    *   `401 Unauthorized`: Invalid credentials.

### 2.3. Using the Access Token

For all protected endpoints, you must include the `access_token` in the `Authorization` header of your HTTP requests, prefixed with `Bearer`.

**Example Header:**
`Authorization: Bearer eyJ...`

## 3. User Management

### 3.1. Get Current User Information

*   **Endpoint:** `GET /api/users/me`
*   **Description:** Retrieves the profile information of the authenticated user.
*   **Authentication:** Required (Bearer Token)
*   **Success Response (200 OK):** Returns the current user's details.

### 3.2. Update User Profile

*   **Endpoint:** `PATCH /api/users/me`
*   **Description:** Updates the age and/or gender of the authenticated user.
*   **Authentication:** Required (Bearer Token)
*   **Request Body (JSON):**
    ```json
    {
      "age": 31,          // Optional
      "gender": "Female"    // Optional
    }
    ```
*   **Success Response (200 OK):** Returns the updated user's public information.

### 3.3. Update User Preferences

*   **Endpoint:** `PUT /api/users/preferences`
*   **Description:** Updates the preferences (e.g., preferred fibers, weaves) for the authenticated user.
*   **Authentication:** Required (Bearer Token)
*   **Request Body (JSON):**
    ```json
    {
      "preferences": {
        "preferred_fibers": ["cotton", "wool"],
        "preferred_weaves": ["plain", "twill"]
      }
    }
    ```
*   **Success Response (200 OK):** Returns the updated user's public information including preferences.

## 4. Fabric Recommendations

### 4.1. Get Fabric Recommendations

*   **Endpoint:** `POST /api/recommendations`
*   **Description:** Generates fabric recommendations based on garment type, user preferences, and climate conditions.
*   **Authentication:** Required (Bearer Token)
*   **Request Body (JSON):**
    ```json
    {
      "garment_type": "shirt",
      "preferences": {
        "preferred_fibers": ["cotton"],
        "preferred_weaves": ["plain"]
      },
      "climate": {
        "temp_c": 25.0,
        "humidity": 60.0
      }
    }
    ```
*   **Success Response (200 OK):** Returns a list of recommended fabrics.

## 5. Feedback

### 5.1. Submit Feedback

*   **Endpoint:** `POST /api/feedback`
*   **Description:** Allows users to submit feedback on recommendations.
*   **Authentication:** Required (Bearer Token)
*   **Request Body (JSON):**
    ```json
    {
      "garment_type": "shirt",
      "climate": {"temp_c": 25.0, "humidity": 60.0},
      "recommendation": [
        {"fabric": "Cotton Poplin", "score": 0.85}
      ],
      "rating": 5,
      "comment": "Very useful recommendations!" // Optional
    }
    ```
*   **Success Response (200 OK):** `{"ok": true}`

## 6. AI Agent

### 6.1. Interact with AI Agent

*   **Endpoint:** `POST /api/ai-agent`
*   **Description:** Sends data to the AI agent for analysis and recommendations.
*   **Authentication:** Not explicitly shown as required in `main.py` for this endpoint, but typically AI interactions might be protected.
*   **Request Body (JSON):**
    ```json
    {
      "card_data": "Some text or data for the AI to analyze."
    }
    ```
    (Note: `card_data` can be a string or a list of strings as per `aiAgent.py`)
*   **Success Response (200 OK):** Returns the AI agent's response as text.

## 7. Weather Information

### 7.1. Get Current Weather

*   **Endpoint:** `GET /api/weather/current`
*   **Description:** Retrieves current weather conditions for a given latitude and longitude.
*   **Authentication:** Not required.
*   **Query Parameters:**
    *   `lat`: Latitude (float, required)
    *   `lon`: Longitude (float, required)
*   **Success Response (200 OK):** Returns weather data from OpenWeatherMap.

## 8. Running the Application (Local Development)

1.  **Clone the repository:** `git clone <repository_url>`
2.  **Navigate to the backend directory:** `cd texora/backend`
3.  **Create a virtual environment:** `python -m venv .venv`
4.  **Activate the virtual environment:**
    *   Windows: `.\.venv\Scripts\activate`
    *   macOS/Linux: `source ./.venv/bin/activate`
5.  **Install dependencies:** `pip install -r requirements.txt`
6.  **Configure environment variables:** Create a `.env` file in the `backend` directory with at least the following:
    ```
    DATABASE_URL="sqlite:///./test.db"
    SECRET_KEY="your_super_secret_key_here"
    ALGORITHM="HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES=30
    OPENWEATHER_API_KEY="YOUR_OPENWEATHER_API_KEY" # Get this from OpenWeatherMap
    ```
7.  **Run the application:** `python run.py` or `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`

The API will be accessible at `http://0.0.0.0:8000` (or `http://127.0.0.1:8000`).
