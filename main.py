from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base

from routers import auth, expenses, budgets, ai_engine, analytics, income

# Ensure tables are created
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartBudget AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(expenses.router)
app.include_router(budgets.router)
app.include_router(ai_engine.router)
app.include_router(analytics.router)
app.include_router(income.router)

# Mount static files for the frontend, handled after API routes
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
