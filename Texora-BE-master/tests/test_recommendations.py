import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db import Base, get_db, override_get_db, test_engine
from app.recs.model import MLRecommender

# Setup test database
@pytest.fixture(name="client")
def client_fixture():
    Base.metadata.create_all(bind=test_engine)
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client:
        yield client
    Base.metadata.drop_all(bind=test_engine)
    app.dependency_overrides = {} # Clear overrides

def test_ml_recommender_recommend_method():
    recommender = MLRecommender()
    # Test with some sample data
    garment_type = "shirt"
    prefs = {"preferred_fibers": ["cotton"], "preferred_weaves": ["plain"]}
    climate = {"temp_c": 25.0, "humidity": 60.0}
    
    recommendations = recommender.recommend(garment_type, prefs, climate, top_k=2)
    
    assert not recommendations.empty
    assert len(recommendations) <= 2
    assert "fabric" in recommendations.columns
    assert "score" in recommendations.columns

def test_get_recommendations_api(client: TestClient):
    # Register and login a user to get a token
    client.post(
        "/api/auth/register",
        json={"email": "rec_test@example.com", "name": "Rec Test User", "password": "rec_testpassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "rec_test@example.com", "password": "rec_testpassword"}
    )
    token = login_response.json()["access_token"]

    # Make a recommendation request
    response = client.post(
        "/api/recommendations",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "garment_type": "shirt",
            "preferences": {"preferred_fibers": ["cotton"], "preferred_weaves": ["plain"]},
            "climate": {"temp_c": 25.0, "humidity": 60.0}
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert "fabric" in data[0]
    assert "score" in data[0]

def test_ml_recommender_evaluate_model():
    recommender = MLRecommender()
    # This test primarily checks if the method runs without errors
    # and prints output, not its numerical correctness.
    recommender.evaluate_model()
    # You might capture stdout here to assert on the printed output if needed
    # For now, just ensuring it doesn't raise an exception is sufficient.
    assert True # If it reaches here, it means no unhandled exceptions occurred