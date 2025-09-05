import pytest
from fastapi.testclient import TestClient
from app.main import app
from unittest.mock import patch

# Create a synchronous TestClient instance
client = TestClient(app)

def test_ai_agent_endpoint():
    with patch("google.generativeai.configure"), \
         patch("google.generativeai.GenerativeModel.generate_content") as mock_generate_content:
        mock_response = mock_generate_content.return_value
        mock_response.text = "Mocked AI Agent Recommendation"

        response = client.post(
            "/api/ai-agent",
            json={"card_data": "Some input data for AI agent"}
        )
        
        assert response.status_code == 200
        assert response.json() == "Mocked AI Agent Recommendation"
        
        mock_generate_content.assert_called_once()
        args, kwargs = mock_generate_content.call_args
        assert args[0] == "Analyze the data given: Some input data for AI agent. Give AI Agent recommendation."

def test_ai_agent_endpoint_list_input():
    with patch("google.generativeai.configure"), \
         patch("google.generativeai.GenerativeModel.generate_content") as mock_generate_content:
        mock_response = mock_generate_content.return_value
        mock_response.text = "Mocked AI Agent Recommendation for list"

        response = client.post(
            "/api/ai-agent",
            json={"card_data": ["item1", "item2", "item3"]}
        )
        
        assert response.status_code == 200
        assert response.json() == "Mocked AI Agent Recommendation for list"
        
        mock_generate_content.assert_called_once()
        args, kwargs = mock_generate_content.call_args
        assert args[0] == "Analyze the data given: item1 | item2 | item3. Give AI Agent recommendation."

def test_ai_agent_endpoint_empty_input():
    with patch("google.generativeai.configure"): # Mock configure even for empty input
        response = client.post(
            "/api/ai-agent",
            json={"card_data": ""}
        )
    assert response.status_code == 400 # Expect 400 for empty prompt
    assert "Prompt cannot be empty" in response.json()["detail"]

def test_ai_agent_endpoint_exception_handling():
    with patch("google.generativeai.configure"), \
         patch("google.generativeai.GenerativeModel.generate_content") as mock_generate_content:
        mock_generate_content.side_effect = Exception("API Error")

        response = client.post(
            "/api/ai-agent",
            json={"card_data": "Some data"}
        )
        
        assert response.status_code == 500
        assert "Internal Server Error" in response.json()["detail"]
