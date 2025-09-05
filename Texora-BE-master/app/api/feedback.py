from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..db import get_db
from ..schemas import NewFeedbackIn, NewFeedbackOut
from ..security import get_current_user
from ..models import User, NewFeedback
import json
from typing import List, Optional

router = APIRouter()

@router.post("/feedback")
async def submit_feedback(
    feedback_data: NewFeedbackIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Convert recommendations and preferences to JSON strings
    recommendations_json = json.dumps(feedback_data.recommendations)
    preferences_json = json.dumps(feedback_data.preferences)

    # Create a new NewFeedback instance with new fields
    new_feedback_entry = NewFeedback(
        user_id=current_user.id,
        message=feedback_data.message,
        recommendations_json=recommendations_json,
        preferences_json=preferences_json,
        garmentType=feedback_data.garmentType,
        temperature=feedback_data.temperature,
        humidity=feedback_data.humidity,
        windSpeed=feedback_data.windSpeed
    )

    # Add to database and commit
    db.add(new_feedback_entry)
    db.commit()
    db.refresh(new_feedback_entry)

    return {"message": "Feedback received successfully!", "feedback_id": new_feedback_entry.id}

@router.get("/feedback/me", response_model=List[NewFeedbackOut])
async def get_my_feedback(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    feedback_entries = db.query(NewFeedback).filter(NewFeedback.user_id == current_user.id).all()
    
    # Convert JSON strings back to Python objects for the response model
    for entry in feedback_entries:
        entry.recommendations = json.loads(entry.recommendations_json)
        entry.preferences = json.loads(entry.preferences_json)
    
    return feedback_entries

@router.delete("/feedback/{feedback_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_feedback(
    feedback_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    feedback_to_delete = db.query(NewFeedback).filter(NewFeedback.id == feedback_id).first()

    if not feedback_to_delete:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Feedback not found")

    if feedback_to_delete.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this feedback")

    db.delete(feedback_to_delete)
    db.commit()
    return # No content for 204
