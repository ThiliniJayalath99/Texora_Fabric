from fastapi import FastAPI, Depends, HTTPException, status, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
import json

from .db import Base, engine, get_db
from .models import User, Feedback
from .schemas import UserCreate, UserLogin, UserOut, Token, PreferencesUpdate, RecommendationIn, FabricOut, FeedbackIn, UserUpdateProfile
from .security import get_password_hash, verify_password, create_access_token, get_current_user
from .config import settings
from .recs.model import MLRecommender
from .api import weather
from .api import feedback # New import
from .aiAgent import aiAgent
from .aiAgentImage import aiAgentImage

app = FastAPI(title="Texora API", version="0.1.0")

origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)
recommender = MLRecommender()

app.include_router(weather.router, tags=["weather"])
app.include_router(feedback.router, prefix="/api", tags=["feedback"]) # New router inclusion

@app.post("/api/auth/register", response_model=UserOut)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=user_in.email, name=user_in.name, age=user_in.age, gender=user_in.gender, hashed_password=get_password_hash(user_in.password), preferences="{}")
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserOut(id=user.id, email=user.email, name=user.name, age=user.age, gender=user.gender, preferences={})

@app.post("/api/auth/login", response_model=Token)
def login(creds: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == creds.email).first()
    if not user or not verify_password(creds.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(data={"sub": user.email}, expires_delta=access_token_expires)
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/users/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    prefs = json.loads(current_user.preferences or "{}")
    return UserOut(id=current_user.id, email=current_user.email, name=current_user.name, age=current_user.age, gender=current_user.gender, preferences=prefs)

@app.patch("/api/users/me", response_model=UserOut)
def update_user_profile(body: UserUpdateProfile, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if body.age is not None:
        current_user.age = body.age
    if body.gender is not None:
        current_user.gender = body.gender
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    prefs = json.loads(current_user.preferences or "{}")
    return UserOut(id=current_user.id, email=current_user.email, name=current_user.name, age=current_user.age, gender=current_user.gender, preferences=prefs)

@app.put("/api/users/preferences", response_model=UserOut)
def update_prefs(body: PreferencesUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    current_user.preferences = json.dumps(body.preferences or {})
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return {"id": current_user.id, "email": current_user.email, "name": current_user.name, "preferences": body.preferences}

@app.post("/api/recommendations", response_model=list[FabricOut])
async def recommend(inp: RecommendationIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    df = recommender.recommend(inp.garment_type, inp.preferences or {}, inp.climate.model_dump(), 3)
    recommendations_with_images = []
    for _, row in df.iterrows():
        prompt = (
            f"Generate a realistic image of a single {inp.garment_type} made of {row['fabric']} fabric. "
            f"The fabric is {row['fiber']} with a {row['weave']} weave."
        )
        image_data = aiAgentImage(prompt)
        recommendation = row.to_dict()
        recommendation["image_base64"] = image_data["image_base64"]
        recommendations_with_images.append(recommendation)
    return recommendations_with_images

@app.post("/api/feedback")
def feedback(body: FeedbackIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rec_json = json.dumps(body.recommendation)
    climate_json = json.dumps(body.climate)
    fb = Feedback(user_id=current_user.id, garment_type=body.garment_type, climate_json=climate_json, recommendation_json=rec_json, rating=body.rating, comment=body.comment or "")
    db.add(fb)
    db.commit()
    return {"ok": True}

# AI Agent route
@app.post("/api/ai-agent")
async def recomm(card_data: dict = Body(...)):
    return aiAgent(card_data)