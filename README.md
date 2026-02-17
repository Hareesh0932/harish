# Property Intelligence Platform

A full-stack web application for property management with predictive analytics for lease renewals, maintenance risk, and rent pricing.

## Tech Stack

- **Frontend**: React + Vite, Axios, Chart.js
- **Backend**: Node.js + Express.js
- **Database**: SQLite (better-sqlite3)

## Features

1. **Lease Renewal Prediction** - Predicts tenant renewal probability based on payment history, maintenance requests, and satisfaction scores
2. **Predictive Maintenance Risk** - Calculates maintenance risk scores for property units
3. **Rent Pricing Recommendations** - Provides rent adjustment recommendations based on occupancy and market data
4. **Dashboard** - Overview of key metrics and visualizations

## Setup Instructions

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The backend server will run on `http://localhost:3001`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/tenants` - Get all tenants with renewal predictions
- `GET /api/maintenance` - Get all maintenance records with risk scores
- `GET /api/pricing` - Get all pricing recommendations
- `GET /api/dashboard` - Get dashboard summary data

## Database

The SQLite database (`property_intelligence.db`) is automatically created and seeded with sample data when the backend starts.

## Project Structure

```
property-intelligence-platform/
├── backend/
│   ├── index.js
│   ├── database.js
│   ├── routes/
│   │   ├── tenants.js
│   │   ├── maintenance.js
│   │   ├── pricing.js
│   │   └── dashboard.js
│   └── services/
│       ├── tenantService.js
│       ├── maintenanceService.js
│       └── pricingService.js
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Tenants.jsx
    │   │   ├── Maintenance.jsx
    │   │   └── Pricing.jsx
    │   ├── api/
    │   │   └── client.js
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

