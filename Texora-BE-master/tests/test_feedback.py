import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db import Base, get_db, override_get_db, test_engine

# Setup test database
@pytest.fixture(name="client")
def client_fixture():
    Base.metadata.create_all(bind=test_engine)
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client:
        yield client
    Base.metadata.drop_all(bind=test_engine)
    app.dependency_overrides = {} # Clear overrides

def test_submit_feedback(client: TestClient):
    # Register and login a user to get a token
    client.post(
        "/api/auth/register",
        json={"email": "feedback_test@example.com", "name": "Feedback User", "password": "feedbackpassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "feedback_test@example.com", "password": "feedbackpassword"}
    )
    token = login_response.json()["access_token"]

    # Submit feedback
    response = client.post(
        "/api/feedback",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "garment_type": "shirt",
            "climate": {"temp_c": 20.0, "humidity": 50.0},
            "recommendation": [{"fabric": "Cotton", "score": 0.9}],
            "rating": 4,
            "comment": "Good recommendation for the climate."
        }
    )
    assert response.status_code == 200
    assert response.json() == {"ok": True}

def test_submit_feedback_no_comment(client: TestClient):
    # Register and login a user to get a token
    client.post(
        "/api/auth/register",
        json={"email": "feedback_test2@example.com", "name": "Feedback User 2", "password": "feedbackpassword2"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "feedback_test2@example.com", "password": "feedbackpassword2"}
    )
    token = login_response.json()["access_token"]

    # Submit feedback without comment
    response = client.post(
        "/api/feedback",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "garment_type": "pants",
            "climate": {"temp_c": 15.0, "humidity": 70.0},
            "recommendation": [{"fabric": "Wool", "score": 0.8}],
            "rating": 5
        }
    )
    assert response.status_code == 200
    assert response.json() == {"ok": True}

def test_submit_new_feedback(client: TestClient):
    # Register and login a user to get a token
    client.post(
        "/api/auth/register",
        json={"email": "new_feedback_test@example.com", "name": "New Feedback User", "password": "newfeedbackpassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "new_feedback_test@example.com", "password": "newfeedbackpassword"}
    )
    token = login_response.json()["access_token"]

    # Submit new feedback with new fields
    response = client.post(
        "/api/feedback",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "message": "This is a test feedback message.",
            "recommendations": ["item_a", "item_b"],
            "preferences": {"color": "blue", "size": "M"},
            "garmentType": "t-shirt",
            "temperature": 25.5,
            "humidity": 60.0,
            "windSpeed": 10.2
        }
    )
    assert response.status_code == 200
    assert response.json() == {"message": "Feedback received successfully!", "feedback_id": 1}

def test_get_my_feedback(client: TestClient):
    # Register and login a user to get a token
    client.post(
        "/api/auth/register",
        json={"email": "retrieve_feedback_test@example.com", "name": "Retrieve User", "password": "retrievepassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "retrieve_feedback_test@example.com", "password": "retrievepassword"}
    )
    token = login_response.json()["access_token"]

    # Submit some feedback with new fields
    feedback_data = {
        "message": "This is a retrieved feedback message.",
        "recommendations": ["item_x", "item_y"],
        "preferences": {"theme": "dark", "notifications": True},
        "garmentType": "jacket",
        "temperature": 15.0,
        "humidity": 70.0,
        "windSpeed": 5.0
    }
    submit_response = client.post(
        "/api/feedback",
        headers={"Authorization": f"Bearer {token}"},
        json=feedback_data
    )
    assert submit_response.status_code == 200

    # Retrieve feedback
    retrieve_response = client.get(
        "/api/feedback/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert retrieve_response.status_code == 200
    retrieved_feedback = retrieve_response.json()

    assert len(retrieved_feedback) > 0
    # Find the feedback we just submitted
    found_feedback = next((fb for fb in retrieved_feedback if fb["message"] == feedback_data["message"]), None)
    assert found_feedback is not None
    assert found_feedback["message"] == feedback_data["message"]
    assert found_feedback["recommendations"] == feedback_data["recommendations"]
    assert found_feedback["preferences"] == feedback_data["preferences"]
    assert found_feedback["garmentType"] == feedback_data["garmentType"]
    assert found_feedback["temperature"] == feedback_data["temperature"]
    assert found_feedback["humidity"] == feedback_data["humidity"]
    assert found_feedback["windSpeed"] == feedback_data["windSpeed"]
    assert "id" in found_feedback
    assert "user_id" in found_feedback
    assert "created_at" in found_feedback

def test_delete_feedback_success(client: TestClient):
    # Register and login a user to get a token
    client.post(
        "/api/auth/register",
        json={"email": "delete_success_test@example.com", "name": "Delete User", "password": "deletepassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "delete_success_test@example.com", "password": "deletepassword"}
    )
    token = login_response.json()["access_token"]

    # Submit feedback to delete
    submit_response = client.post(
        "/api/feedback",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "message": "Feedback to be deleted.",
            "recommendations": [],
            "preferences": {}
        }
    )
    assert submit_response.status_code == 200
    feedback_id = submit_response.json()["feedback_id"]

    # Delete the feedback
    delete_response = client.delete(
        f"/api/feedback/{feedback_id}",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert delete_response.status_code == 204

    # Try to retrieve the deleted feedback
    retrieve_response = client.get(
        "/api/feedback/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert retrieve_response.status_code == 200
    retrieved_feedback = retrieve_response.json()
    assert not any(fb["id"] == feedback_id for fb in retrieved_feedback)

def test_delete_feedback_unauthorized(client: TestClient):
    # Register and login user 1 (owner)
    client.post(
        "/api/auth/register",
        json={"email": "owner_delete_test@example.com", "name": "Owner User", "password": "ownerpassword"}
    )
    owner_login_response = client.post(
        "/api/auth/login",
        json={"email": "owner_delete_test@example.com", "password": "ownerpassword"}
    )
    owner_token = owner_login_response.json()["access_token"]

    # Submit feedback by owner
    submit_response = client.post(
        "/api/feedback",
        headers={"Authorization": f"Bearer {owner_token}"},
        json={
            "message": "Owner's feedback.",
            "recommendations": [],
            "preferences": {}
        }
    )
    assert submit_response.status_code == 200
    feedback_id = submit_response.json()["feedback_id"]

    # Register and login user 2 (unauthorized)
    client.post(
        "/api/auth/register",
        json={"email": "unauth_delete_test@example.com", "name": "Unauthorized User", "password": "unauthpassword"}
    )
    unauth_login_response = client.post(
        "/api/auth/login",
        json={"email": "unauth_delete_test@example.com", "password": "unauthpassword"}
    )
    unauth_token = unauth_login_response.json()["access_token"]

    # Try to delete owner's feedback with unauthorized user's token
    delete_response = client.delete(
        f"/api/feedback/{feedback_id}",
        headers={"Authorization": f"Bearer {unauth_token}"}
    )
    assert delete_response.status_code == 403
    assert delete_response.json()["detail"] == "Not authorized to delete this feedback"

def test_delete_feedback_not_found(client: TestClient):
    # Register and login a user
    client.post(
        "/api/auth/register",
        json={"email": "not_found_delete_test@example.com", "name": "Not Found User", "password": "notfoundpassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "not_found_delete_test@example.com", "password": "notfoundpassword"}
    )
    token = login_response.json()["access_token"]

    # Try to delete a non-existent feedback
    delete_response = client.delete(
        "/api/feedback/99999", # Assuming 99999 does not exist
        headers={"Authorization": f"Bearer {token}"}
    )
    assert delete_response.status_code == 404
    assert delete_response.json()["detail"] == "Feedback not found"