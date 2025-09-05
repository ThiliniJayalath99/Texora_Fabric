from pydantic import BaseModel, EmailStr, field_validator
from typing import List, Optional, Any, Dict
from datetime import datetime

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    age: Optional[int] = None
    gender: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: EmailStr
    name: str
    age: Optional[int] = None
    gender: Optional[str] = None
    preferences: Dict[str, Any]

    class Config:
        from_attributes = True

class UserUpdateProfile(BaseModel):
    age: Optional[int] = None
    gender: Optional[str] = None

class PreferencesUpdate(BaseModel):
    preferences: Dict[str, Any]

class ClimateIn(BaseModel):
    temp_c: float
    humidity: float

class RecommendationIn(BaseModel):
    garment_type: str
    preferences: Dict[str, Any] = {}
    climate: ClimateIn

class FabricOut(BaseModel):
    fabric: str
    fiber: str
    weave: str
    warmth: float
    breathability: float
    sustainability: float
    score: float
    garment_types: str
    gsm: float
    moisture_wicking: float
    uv_protection: float
    durability: float
    comfort: float
    image_base64: Optional[str] = None # Added field

class FeedbackIn(BaseModel):
    garment_type: str
    climate: Dict[str, Any]
    recommendation: List[Dict[str, Any]]
    rating: int
    comment: Optional[str] = ""

class Fabric(BaseModel):
    id: int
    name: str
    weight: float
    breathability: float
    gsm: float | None = None
    moisture_wicking: bool | None = None
    uv_protection: bool | None = None

# New schema for the /api/feedback endpoint (input)
class NewFeedbackIn(BaseModel):
    message: str
    recommendations: List[Dict[str, Any]]  # ✅ accept list of dicts
    preferences: Dict[str, Any]            # ✅ accept JSON object
    garmentType: Optional[str] = None # New field
    temperature: Optional[float] = None # New field
    humidity: Optional[float] = None # New field
    windSpeed: Optional[float] = None # New field

# New schema for retrieving feedback (output)
class NewFeedbackOut(BaseModel):
    id: int
    user_id: int
    message: str
    recommendations: List[Dict[str, Any]]  # ✅ accept list of dicts
    preferences: Dict[str, Any]   
    garmentType: Optional[str] = None # New field
    temperature: Optional[float] = None # New field
    humidity: Optional[float] = None # New field
    windSpeed: Optional[float] = None # New field
    created_at: datetime

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }