# Smart-Personal-Budget-Financial-Advisor-System

[![CI](https://github.com/harshith1432/Smart-Personal-Budget-Financial-Advisor-System/actions/workflows/ci.yml/badge.svg)](https://github.com/harshith1432/Smart-Personal-Budget-Financial-Advisor-System/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) ![Python](https://img.shields.io/badge/python-3.12-blue.svg)

*An intelligent, full-stack personal finance manager that tracks expenses, manages budgets, and provides AI-driven financial insights.*

## 🌟 Overview
SmartBudget AI is a comprehensive web application designed to act as your personal financial advisor. Not only does it allow you to track daily expenses and set category-specific monthly budgets, but it also leverages simulated AI logic to predict savings goals, evaluate the safety of prospective purchases, and calculate a dynamic Financial Health Score.

## ✨ Key Features
- **Dashboard Analytics**: Visual breakdown of your monthly income and expenses with interactive charts (Chart.js).
- **Expense Tracking**: Log expenses by date, amount, category, and add optional notes.
- **Budget Management**: Set and monitor monthly spending limits per category, complete with visual progress bars and dynamic alerts when nearing or exceeding limits.
- **AI Financial Advisor**:
  - **Savings Simulator**: Input a financial goal and target date, and let the engine predict your trajectory based on historical cash flow.
  - **Purchase Evaluator**: Input a prospective item's price, and the AI will analyze its impact on your category budget and total income to recommend if it's "safe" to buy.
- **Financial Health Score**: An automatic 0-100 score classifying your financial hygiene based on your income-to-expense ratio and budget adherence.
- **PWA Ready**: Configured with a Service Worker and Web Manifest for future offline capabilities.
- **PDF Export**: Generate a clean, client-side PDF summarizing your current financial portfolio.
- **Modern UI**: Fully responsive Tailwind CSS design with built-in Dark/Light theme toggling.

## 🛠️ Technology Stack
- **Backend:** Python, FastAPI, Uvicorn
- **Database:** PostgreSQL (NeonDB), SQLAlchemy, psycopg2
- **Authentication:** JWT (JSON Web Tokens), bcrypt hashing
- **Frontend:** HTML5, TailwindCSS, Vanilla JavaScript, Chart.js, jsPDF

---

## 📸 Screenshots

*(Add screenshots of the application here once the repository is pushed)*

- **Dashboard View:** Shows the high-level metrics, health score, and spending charts.
- **Expenses View:** The tabular breakdown of logs.
- **Budgets View:** Category limits and alert states.
- **AI Advisor View:** The purchase recommendation engine and simulated goal forecaster.
- **Settings View:** Account income configuration.

*(To add screenshots manually: take a screenshot, place the images in the root directory, and link them using Markdown syntax `![description](filename.png)`)*

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Python 3 installed. You will also need a PostgreSQL database connection string (like NeonDB).

### 1. Clone the repository
```bash
git clone https://github.com/harshith1432/Smart-Personal-Budget-Financial-Advisor-System.git
cd "Smart Personal Budget & Financial Advisor System"
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Environment Variables
Create a `.env` file in the root directory and add the following keys:
```env
DATABASE_URL=postgresql://user:password@host/dbname
SECRET_KEY=your_super_secret_jwt_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 4. Initialize the Database
Run the setup script to create the necessary tables in your PostgreSQL database:
```bash
python init_db.py
```

### 5. Run the Application
Start the uvicorn server:
```bash
python main.py
```
*Alternatively, you can run `uvicorn main:app --reload` directly.*

### 6. Access the Web App
Open your browser and navigate to:
**http://localhost:8000/**

You can also access the automated Swagger API documentation at:
**http://localhost:8000/docs**

---

## 📄 License
This project is open-source and free to use.
