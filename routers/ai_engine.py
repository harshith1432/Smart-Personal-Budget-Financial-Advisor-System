from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
import datetime
import calendar

import models, database
from routers.auth import get_current_user
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(
    prefix="/ai",
    tags=["AI Engine"]
)

class GoalRequest(BaseModel):
    goal_amount: float
    target_date: datetime.date

class GoalPrediction(BaseModel):
    monthly_savings_needed: float
    current_avg_savings: float
    months_to_reach_at_current_rate: float
    is_achievable: bool

@router.post("/predict_savings", response_model=GoalPrediction)
def predict_savings(goal: GoalRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # 1. Get average monthly income
    avg_income = db.query(func.avg(models.Income.monthly_income)).filter(
        models.Income.user_id == current_user.id
    ).scalar() or 0.0
    
    # 2. Get average monthly expenses over the last 3 months
    three_months_ago = datetime.date.today() - datetime.timedelta(days=90)
    total_expenses_3m = db.query(func.sum(models.Expense.amount)).filter(
        models.Expense.user_id == current_user.id,
        models.Expense.date >= three_months_ago
    ).scalar() or 0.0
    
    avg_monthly_expense = total_expenses_3m / 3

    current_avg_savings = max(0, avg_income - avg_monthly_expense)

    today = datetime.date.today()
    months_remaining = (goal.target_date.year - today.year) * 12 + (goal.target_date.month - today.month)
    
    if months_remaining <= 0:
        raise HTTPException(status_code=400, detail="Target date must be in the future")
        
    monthly_savings_needed = goal.goal_amount / months_remaining
    
    months_to_reach = 0
    if current_avg_savings > 0:
        months_to_reach = goal.goal_amount / current_avg_savings
        
    is_achievable = current_avg_savings >= monthly_savings_needed

    return GoalPrediction(
        monthly_savings_needed=round(monthly_savings_needed, 2),
        current_avg_savings=round(current_avg_savings, 2),
        months_to_reach_at_current_rate=round(months_to_reach, 1),
        is_achievable=is_achievable
    )

class PurchaseRequest(BaseModel):
    item_name: str
    price: float
    category: str

class PurchaseRecommendation(BaseModel):
    decision: str
    reason: str

@router.post("/recommend_purchase", response_model=PurchaseRecommendation)
def recommend_purchase(purchase: PurchaseRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    today = datetime.date.today()
    start_of_month = today.replace(day=1)
    
    # Check budget for the category
    budget = db.query(models.Budget).filter(
        models.Budget.user_id == current_user.id,
        models.Budget.category == purchase.category
    ).first()
    
    if budget:
        used_amount = db.query(func.sum(models.Expense.amount)).filter(
            models.Expense.user_id == current_user.id,
            models.Expense.category == purchase.category,
            models.Expense.date >= start_of_month
        ).scalar() or 0.0
        
        remaining = budget.monthly_limit - used_amount
        
        if purchase.price > remaining:
            return PurchaseRecommendation(
                decision="🚫 Not recommended this month",
                reason=f"Purchase exceeds remaining budget for {purchase.category} (${remaining:.2f} left)."
            )
        elif purchase.price > remaining * 0.8:
            return PurchaseRecommendation(
                decision="⚠️ Will delay savings goal / High budget impact",
                reason=f"This is a safe purchase, but will consume >80% of your remaining {purchase.category} budget."
            )
            
    # if no budget, check against total income vs total spending
    total_income = db.query(func.sum(models.Income.monthly_income)).filter(models.Income.user_id == current_user.id).scalar() or 0.0
    total_expense = db.query(func.sum(models.Expense.amount)).filter(models.Expense.user_id == current_user.id, models.Expense.date >= start_of_month).scalar() or 0.0
    
    if (total_expense + purchase.price) > total_income > 0:
        return PurchaseRecommendation(
            decision="🚫 Not recommended",
            reason="This purchase will cause your monthly expenses to exceed your monthly income."
        )

    return PurchaseRecommendation(
        decision="✅ Safe to purchase",
        reason="You have sufficient budget or income leeway for this item."
    )

class HealthScore(BaseModel):
    score: int
    status: str
    tips: List[str]

@router.get("/health_score", response_model=HealthScore)
def get_health_score(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    score = 100
    tips = []
    
    today = datetime.date.today()
    start_of_month = today.replace(day=1)
    
    # 1. Savings rate check
    total_income = db.query(func.sum(models.Income.monthly_income)).filter(models.Income.user_id == current_user.id).scalar() or 0.0
    total_expense = db.query(func.sum(models.Expense.amount)).filter(models.Expense.user_id == current_user.id, models.Expense.date >= start_of_month).scalar() or 0.0
    
    if total_income > 0:
        savings_rate = (total_income - total_expense) / total_income
        if savings_rate < 0.2: # Less than 20% savings
            score -= 15
            tips.append("Try to save at least 20% of your income.")
        if savings_rate < 0:
            score -= 30
            tips.append("🚨 Emergency: You are spending more than you earn.")
    else:
        tips.append("No income data found. Add income to improve accuracy.")
        score -= 20
        
    # 2. Budget discipline check
    budgets = db.query(models.Budget).filter(models.Budget.user_id == current_user.id).all()
    exceeded_count = 0
    for b in budgets:
        used = db.query(func.sum(models.Expense.amount)).filter(
            models.Expense.user_id == current_user.id,
            models.Expense.category == b.category,
            models.Expense.date >= start_of_month
        ).scalar() or 0.0
        if used > b.monthly_limit:
            exceeded_count += 1
            
    if exceeded_count > 0:
        score -= (10 * exceeded_count)
        tips.append(f"You have exceeded your budget in {exceeded_count} categories.")
        
    # Status determination
    status = "Excellent"
    if score < 50:
        status = "Critical - Needs Immediate Action"
    elif score < 70:
        status = "Fair - Room for improvement"
    elif score < 85:
        status = "Good - Keep optimizing"
        
    return HealthScore(score=max(0, min(100, score)), status=status, tips=tips)
