from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Float
from sqlalchemy.orm import relationship, Mapped, mapped_column
from datetime import datetime
from typing import Optional # Added this import
from .db import Base

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(255), default="")
    age: Mapped[int] = mapped_column(Integer, nullable=True)
    gender: Mapped[str] = mapped_column(String(50), nullable=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    preferences: Mapped[str] = mapped_column(Text, default="{}")

    feedback = relationship("Feedback", back_populates="user")

class Feedback(Base):
    __tablename__ = "feedback"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"))
    garment_type: Mapped[str] = mapped_column(String(100))
    climate_json: Mapped[str] = mapped_column(Text)  # {"temp_c":..., "humidity":...}
    recommendation_json: Mapped[str] = mapped_column(Text)  # list of recs returned
    rating: Mapped[int] = mapped_column(Integer)  # 1-5
    comment: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="feedback")

class NewFeedback(Base):
    __tablename__ = "new_feedback"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"))
    message: Mapped[str] = mapped_column(Text, nullable=False)
    recommendations_json: Mapped[str] = mapped_column(Text, nullable=False) # Stored as JSON string
    preferences_json: Mapped[str] = mapped_column(Text, nullable=False) # Stored as JSON string
    garmentType: Mapped[Optional[str]] = mapped_column(String(100), nullable=True) # New field
    temperature: Mapped[Optional[float]] = mapped_column(Float, nullable=True) # New field
    humidity: Mapped[Optional[float]] = mapped_column(Float, nullable=True) # New field
    windSpeed: Mapped[Optional[float]] = mapped_column(Float, nullable=True) # New field
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user = relationship("User", backref="new_feedback")