from database import engine, Base
from models import User, Expense, Budget, SavingsGoal, Income

print("Creating database tables...")
Base.metadata.create_all(bind=engine)
print("Done!")
