from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
import datetime
import calendar

import models, database
from routers.auth import get_current_user
from pydantic import BaseModel
from typing import List, Dict, Any

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

@router.get("/dashboard_summary")
def get_dashboard_summary(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    today = datetime.date.today()
    start_of_month = today.replace(day=1)
    
    total_income = db.query(func.sum(models.Income.monthly_income)).filter(models.Income.user_id == current_user.id).scalar() or 0.0
    total_expense = db.query(func.sum(models.Expense.amount)).filter(
        models.Expense.user_id == current_user.id,
        models.Expense.date >= start_of_month
    ).scalar() or 0.0
    
    balance = total_income - total_expense
    
    return {
        "total_balance": round(balance, 2),
        "monthly_expenses": round(total_expense, 2),
        "monthly_income": round(total_income, 2)
    }

@router.get("/category_chart")
def get_category_chart_data(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    today = datetime.date.today()
    start_of_month = today.replace(day=1)

    expenses_by_category = db.query(
        models.Expense.category, func.sum(models.Expense.amount).label("total")
    ).filter(
        models.Expense.user_id == current_user.id,
        models.Expense.date >= start_of_month
    ).group_by(models.Expense.category).all()
    
    labels = [row.category for row in expenses_by_category]
    data = [row.total for row in expenses_by_category]
    
    return {
        "labels": labels,
        "data": data
    }

@router.get("/monthly_trend")
def get_monthly_trend_chart_data(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    today = datetime.date.today()
    # Get last 6 months
    start_date = today.replace(day=1) - datetime.timedelta(days=150)
    start_date = start_date.replace(day=1)
    
    expenses_by_month = db.query(
        func.extract('year', models.Expense.date).label('year'),
        func.extract('month', models.Expense.date).label('month'),
        func.sum(models.Expense.amount).label('total')
    ).filter(
        models.Expense.user_id == current_user.id,
        models.Expense.date >= start_date
    ).group_by(
        func.extract('year', models.Expense.date),
        func.extract('month', models.Expense.date)
    ).order_by('year', 'month').all()
    
    labels = []
    data = []
    
    for row in expenses_by_month:
        month_name = calendar.month_abbr[int(row.month)]
        labels.append(f"{month_name} {int(row.year)}")
        data.append(row.total)
        
    return {
        "labels": labels,
        "data": data
    }
