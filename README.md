# BloodLink — Emergency Blood Coordination Platform

**BloodLink** is a full-stack emergency blood coordination prototype connecting **Patients & Families**, **Hospitals**, and **Blood Banks** through a single digital coordination workflow.

> **Important Medical & Regulatory Disclaimer:**  
> BloodLink is a software coordination platform only. It is **not** a blood bank, blood-selling business, medical decision-making system, or ambulance/delivery service. Availability responses on BloodLink do **not** establish clinical compatibility, reservation, authorization, or blood release. Licensed blood banks remain solely responsible for physical crossmatching, pilot sample verification, and dispensation.

---

## 1. Architecture & Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Lucide React
- **Backend:** Python, Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended, Flask-CORS, Gunicorn
- **Database:** SQLite (local development & testing) / PostgreSQL (production deployment)

### Backend Structure
```
backend/
├── app/
│   ├── __init__.py          # Flask app factory, CORS, JWT, error handlers, CLI commands
│   ├── config.py            # Environment-driven Development / Testing / Production configs
│   ├── extensions.py        # SQLAlchemy, Migrate, JWTManager instances
│   ├── seed.py              # Controlled fictional demo data seeder (`flask seed`)
│   ├── models/              # User, TokenBlocklist, Institution, BloodInventory, BloodRequest,
│   │                        # BloodBankResponse, RequestEvent, Conversation, Message, Notification, AuditLog
│   ├── routes/              # Modular REST blueprints under /api/v1/
│   └── utils/               # RBAC decorators, input validators, audit logger
├── migrations/              # Alembic database migrations
├── tests/test_api.py        # Pytest API & RBAC test suite
├── .env.example
├── requirements.txt
└── run.py                   # App entrypoint (`gunicorn run:app`)
```

---

## 2. Local Setup & Running the Project

### Prerequisites
- Python 3.10+
- Node.js 18+ and `npm`

### Backend Setup
```powershell
# 1. Navigate to backend
cd backend

# 2. Create .env from example (optional for local SQLite defaults)
copy .env.example .env

# 3. Install dependencies (using project .venv)
..\.venv\Scripts\pip.exe install -r requirements.txt

# 4. Run database migrations & seed fictional demo data
$env:FLASK_APP="run.py"
..\.venv\Scripts\flask.exe db upgrade
..\.venv\Scripts\flask.exe seed

# 5. Start the Flask API server (http://127.0.0.1:5000)
..\.venv\Scripts\python.exe run.py
```

### Frontend Setup
```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173/BloodLink/` in your browser.

---

## 3. Running Automated Tests & Production Build

```powershell
# Backend pytest suite (uses isolated in-memory SQLite)
cd backend
..\.venv\Scripts\python.exe -m pytest tests/ -v

# Frontend production build
npm --prefix frontend run build
```

---

## 4. Environment Variables

### Backend (`backend/.env`)
- `FLASK_ENV`: `development` or `production`
- `SECRET_KEY` / `JWT_SECRET_KEY`: Strong random secrets (never commit real secrets)
- `DATABASE_URL`: PostgreSQL connection string in production (blank defaults to local SQLite)
- `CORS_ORIGINS`: Allowed frontend origins (e.g. `https://taskeenshaikh709-lang.github.io`)
- `ENABLE_DEMO_SWITCH`: `true` for demo/staging, `false` for strict production

### Frontend (`frontend/.env`)
- `VITE_API_BASE_URL`: Backend REST API base URL (e.g. `http://127.0.0.1:5000/api/v1` or your Render URL)
- `VITE_USE_BACKEND_API`: `true` to connect to the live Flask backend, `false` for standalone localStorage demo mode

---

## 5. Deployment Instructions

### Backend (Render + PostgreSQL)
1. Create a **PostgreSQL** database on Render and copy its **Internal Database URL**.
2. Create a new **Web Service** on Render connected to your GitHub repo with **Root Directory** set to `backend` (or deploy via the root `render.yaml` Blueprint).
3. **Build Command:** `pip install -r requirements.txt`
4. **Start Command:** `flask --app run:app db upgrade && flask --app run:app seed && gunicorn run:app --bind 0.0.0.0:$PORT --workers 2 --threads 4 --timeout 120`
5. **Health Check Path:** `/api/v1/health`
6. Set environment variables: `FLASK_APP=run.py`, `FLASK_ENV=production`, `DATABASE_URL`, `SECRET_KEY`, `JWT_SECRET_KEY`, `CORS_ORIGINS` (e.g. `https://your-app.vercel.app`), `ENABLE_DEMO_SWITCH=true`.

### Frontend (Vercel)
1. Import the repository in Vercel and set **Root Directory** to `frontend` (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
2. Add Environment Variables in Vercel:
   - `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api/v1`
   - `VITE_USE_BACKEND_API=true`
3. Deploy — `frontend/vercel.json` handles SPA client-side routing automatically.
4. Update `CORS_ORIGINS` on Render to your live `https://your-app.vercel.app` URL.

---

## 6. Demo Limitations
- Demo accounts (`hospital@bloodlink.org`, `bank@bloodlink.org`, `public@bloodlink.org`, `donor@bloodlink.org`, `admin@bloodlink.org`, password `demo123`) use fictional Mumbai data.
- Messaging uses REST persistence (not WebSocket push).
- If `VITE_USE_BACKEND_API=false`, the frontend runs in standalone browser `localStorage` simulation mode.
