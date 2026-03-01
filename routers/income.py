from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
import datetime

import models, database
from routers.auth import get_current_user
from pydantic import BaseModel

router = APIRouter(
    prefix="/income",
    tags=["Income"]
)

class IncomeBase(BaseModel):
    monthly_income: float

class IncomeCreate(IncomeBase):
    pass

class Income(IncomeBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

@router.post("/", response_model=Income, status_code=status.HTTP_201_CREATED)
def set_income(income: IncomeCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # Check if user already has an income entry, if so update it
    db_income = db.query(models.Income).filter(models.Income.user_id == current_user.id).first()
    
    if db_income:
        db_income.monthly_income = income.monthly_income
        db.commit()
        db.refresh(db_income)
        return db_income
    else:
        new_income = models.Income(monthly_income=income.monthly_income, user_id=current_user.id)
        db.add(new_income)
        db.commit()
        db.refresh(new_income)
        return new_income

@router.get("/", response_model=Income)
def get_income(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    db_income = db.query(models.Income).filter(models.Income.user_id == current_user.id).first()
    if not db_income:
        return Income(id=0, user_id=current_user.id, monthly_income=0.0)
    return db_income
