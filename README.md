# KisanDB

KisanDB is a comprehensive digital platform designed to empower farmers by providing tools to manage their crop inventory, track sales, and make data-driven decisions. The platform integrates artificial intelligence to offer accurate price predictions and live market (Mandi) prices directly from official government sources.

## Screenshots

![Dashboard Overview](img/image.png)

![Inventory Management](img/image%20copy.png)

![AI Query Interface](img/image%20copy%202.png)

## Key Features

- **Inventory Management**: Farmers can easily add, update, and monitor their crop stock in real-time.
- **Sales Tracking**: Record sales transactions, calculate profits, and view visual analytics of monthly earnings.
- **Live Mandi Prices**: Integration with the data.gov.in API to provide real-time agricultural commodity prices across different states and districts in India.
- **AI Price Prediction**: Machine learning models trained on historical data to forecast future crop prices and suggest the best time to sell.
- **Smart Query Assistant**: An AI-powered voice and text interface that allows farmers to ask questions about their stock or market prices in natural language.
- **Bilingual Interface**: Full support for both English and Hindi languages to ensure accessibility for all users.
- **Secure Authentication**: Robust user registration and login system with JWT-based session management.

## Technology Stack

The application is built using a modern, scalable architecture:

- **Frontend**: Next.js (App Router), React, Tailwind CSS, Framer Motion, Chart.js
- **Primary Backend**: Node.js Next.js API Routes
- **Database**: MongoDB Atlas with Mongoose ODM
- **Machine Learning Services**: Python, Flask, Pandas, Scikit-learn
- **External APIs**: data.gov.in (Agmarknet), Groq (LLM for natural language processing)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Python (v3.8 or higher)
- MongoDB Atlas account

### 1. Main Web Application Setup

1. Clone the repository and navigate to the project directory.
2. Install the Node.js dependencies:
   ```bash
   npm install
   ```
3. Configure the environment variables by updating or creating the `.env.local` file in the root directory. You will need your MongoDB connection string and API keys.
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   The application will be available at http://localhost:3000.

### 2. Python Machine Learning Services Setup

The platform relies on two Python Flask servers for advanced data processing and live market integrations.

1. Ensure you have the proper virtual environment activated (e.g., `venv_fresh`).
2. Start the Price Prediction API server:
   ```bash
   python ml/step3_api_server.py
   ```
   This server will run on http://localhost:5000.
3. Start the Live Mandi Price API server:
   ```bash
   python ml/mandi_live.py
   ```
   This server will run on http://localhost:5001.

## Usage

Once all servers are running, access the web application through your browser. You can create a new farmer account, add crops to your inventory, record sales, and navigate to the Query page to interact with the AI assistant regarding your stock or current market prices.

## Copyright and License

&copy; 2026 Taniiie. All Rights Reserved.

This project and its contents are the property of the author. You may not reproduce, distribute, or commercially exploit the content without express written permission.
