from fastapi import APIRouter, Query
from ..lib.weather import fetch_weather

router = APIRouter()

@router.get("/weather/current")
async def get_weather(lat: float = Query(...), lon: float = Query(...)):
    return await fetch_weather(lat, lon)
