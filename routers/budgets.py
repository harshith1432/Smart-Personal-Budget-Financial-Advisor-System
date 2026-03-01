from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
import datetime

import models, database
from routers.auth import get_current_user
from pydantic import BaseModel

router = APIRouter(
    prefix="/budgets",
    tags=["Budgets"]
)

class BudgetBase(BaseModel):
    category: str
    monthly_limit: float

class BudgetCreate(BudgetBase):
    pass

class Budget(BudgetBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class BudgetStatus(BaseModel):
    category: str
    monthly_limit: float
    used_amount: float
    percentage_used: float
    alert_status: str

@router.post("/", response_model=Budget, status_code=status.HTTP_201_CREATED)
def create_or_update_budget(budget: BudgetCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    db_budget = db.query(models.Budget).filter(models.Budget.user_id == current_user.id, models.Budget.category == budget.category).first()
    if db_budget:
        db_budget.monthly_limit = budget.monthly_limit
        db.commit()
        db.refresh(db_budget)
        return db_budget
    
    new_budget = models.Budget(**budget.dict(), user_id=current_user.id)
    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)
    return new_budget

@router.get("/status", response_model=List[BudgetStatus])
def get_budget_status(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    budgets = db.query(models.Budget).filter(models.Budget.user_id == current_user.id).all()
    status_list = []
    
    today = datetime.date.today()
    start_of_month = today.replace(day=1)
    
    for budget in budgets:
        # Calculate used amount for the current month
        used_amount = db.query(func.sum(models.Expense.amount)).filter(
            models.Expense.user_id == current_user.id,
            models.Expense.category == budget.category,
            models.Expense.date >= start_of_month
        ).scalar() or 0.0
        
        percentage = (used_amount / budget.monthly_limit) * 100 if budget.monthly_limit > 0 else 0
        
        alert = "Normal"
        if percentage >= 100:
            alert = "Exceeded"
        elif percentage >= 75:
            alert = "Warning"
            
        status_list.append(BudgetStatus(
            category=budget.category,
            monthly_limit=budget.monthly_limit,
            used_amount=used_amount,
            percentage_used=round(percentage, 2),
            alert_status=alert
        ))
        
    return status_list
