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

def test_register_user(client: TestClient):
    response = client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "name": "Test User", "password": "testpassword"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@example.com"
    assert "id" in data

def test_register_existing_user(client: TestClient):
    client.post(
        "/api/auth/register",
        json={"email": "test2@example.com", "name": "Test User 2", "password": "testpassword"}
    )
    response = client.post(
        "/api/auth/register",
        json={"email": "test2@example.com", "name": "Test User 2", "password": "testpassword"}
    )
    assert response.status_code == 400
    assert "Email already registered" in response.json()["detail"]

def test_login_user(client: TestClient):
    client.post(
        "/api/auth/register",
        json={"email": "login@example.com", "name": "Login User", "password": "loginpassword"}
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "login@example.com", "password": "loginpassword"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_login_invalid_credentials(client: TestClient):
    response = client.post(
        "/api/auth/login",
        json={"email": "nonexistent@example.com", "password": "wrongpassword"}
    )
    assert response.status_code == 401
    assert "Invalid credentials" in response.json()["detail"]

def test_get_current_user(client: TestClient):
    client.post(
        "/api/auth/register",
        json={"email": "current@example.com", "name": "Current User", "password": "currentpassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "current@example.com", "password": "currentpassword"}
    )
    token = login_response.json()["access_token"]

    response = client.get(
        "/api/users/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "current@example.com"
    assert data["name"] == "Current User"

def test_update_user_profile(client: TestClient):
    client.post(
        "/api/auth/register",
        json={"email": "update@example.com", "name": "Update User", "password": "updatepassword", "age": 25, "gender": "Male"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "update@example.com", "password": "updatepassword"}
    )
    token = login_response.json()["access_token"]

    update_response = client.patch(
        "/api/users/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"age": 30, "gender": "Female"}
    )
    assert update_response.status_code == 200
    data = update_response.json()
    assert data["age"] == 30
    assert data["gender"] == "Female"

def test_update_user_preferences(client: TestClient):
    client.post(
        "/api/auth/register",
        json={"email": "prefs@example.com", "name": "Prefs User", "password": "prefspassword"}
    )
    login_response = client.post(
        "/api/auth/login",
        json={"email": "prefs@example.com", "password": "prefspassword"}
    )
    token = login_response.json()["access_token"]

    prefs_response = client.put(
        "/api/users/preferences",
        headers={"Authorization": f"Bearer {token}"},
        json={"preferences": {"preferred_fibers": ["cotton", "silk"], "preferred_weaves": ["satin"]}}
    )
    assert prefs_response.status_code == 200
    data = prefs_response.json()
    assert data["preferences"] == {"preferred_fibers": ["cotton", "silk"], "preferred_weaves": ["satin"]}