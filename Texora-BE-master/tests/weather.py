import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_weather_route():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        resp = await ac.get("/api/weather/current?lat=6.9271&lon=79.8612")
    assert resp.status_code == 200
    data = resp.json()
    assert "temperature_c" in data
