import httpx

async def fetch_weather(lat: float, lon: float) -> dict:
    """Fetch current weather from Open-Meteo API."""
    url = (
        f"https://api.open-meteo.com/v1/forecast"
        f"?latitude={lat}&longitude={lon}&current_weather=true"
    )
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(url)
        resp.raise_for_status()
        data = resp.json()
        cw = data.get("current_weather", {})
        return {
            "temperature_c": cw.get("temperature"),
            "windspeed": cw.get("windspeed"),
            "relative_humidity": cw.get("relativehumidity", 50),  # fallback
        }
