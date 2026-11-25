# GridMitra — Smart EV Energy Management Platform

GridMitra is a **Grid-First, Solar-Optional, Retrofit-Ready** EV charging management platform designed for Mumbai residential housing societies. It protects society transformers with deterministic capacity guards, schedules charging fairly using **FairShare AI**, supports urgent **EmergencyBoost** overrides, forecasts 24-hour demand via **ChargePredict**, tracks optional **SolarCredits**, and includes an interactive **7-Scenario Simulation Center**.

---

## Tech Stack

- **Backend:** Python, Flask (App Factory + Blueprints), SQLAlchemy, Flask-Migrate (Alembic), PyJWT, Pydantic, Passlib/bcrypt
- **Database:** PostgreSQL (via `DATABASE_URL`) with automatic local SQLite fallback (`backend/gridmitra.db`)
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Zustand, Recharts, React Hook Form + Zod, Lucide Icons

---

## Local Setup & Run Commands

### 1. Backend Setup (Windows PowerShell)

```powershell
# From the workspace root
.\backend\venv\Scripts\Activate.ps1
$env:PYTHONPATH = "."

# Run database migrations (if needed)
.\backend\venv\Scripts\flask --app backend.run:app db upgrade

# Seed idempotent demo data (Small Society + Large Society)
.\backend\venv\Scripts\python -m backend.app.seed.demo_data

# Run backend API server on http://127.0.0.1:5000
.\backend\venv\Scripts\python -m backend.run
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend dev server runs at `http://localhost:3000` and proxies `/api` requests to `http://127.0.0.1:5000`.

### 3. Production Build & Tests

```powershell
# Backend test suite (from workspace root)
$env:PYTHONPATH = "."
.\backend\venv\Scripts\python -m pytest backend/tests -v

# Frontend typecheck & production bundle
cd frontend
npx tsc --noEmit
npm run build
```

---

## Seeded Demo Login Credentials

All seeded demo accounts use the password **`Password@123`**:

| Role | Name | Email | Password | Society |
| :--- | :--- | :--- | :--- | :--- |
| **Resident** | Aarav Mehta | `resident@gridmitra.in` | `Password@123` | Sea Breeze CHS (50 flats, 3 chargers) |
| **Society Admin** | Rajesh Kulkarni | `admin@gridmitra.in` | `Password@123` | Sea Breeze CHS (50 flats, 3 chargers) |
| **Simulation Operator** | Dev Simulation Controller | `operator@gridmitra.in` | `Password@123` | Full access + Simulation Center |

Additional seeded resident accounts (`Password@123`):
- `priya.sharma@gridmitra.in` (Sea Breeze CHS, MG ZS EV)
- `vikram.patel@gridmitra.in` (Sea Breeze CHS, Ather 450X)
- `ananya.deshmukh@gridmitra.in` (Hiranandani Heritage Heights CHS — 200 flats, 20 chargers, 45 kWp Solar, Hyundai Ioniq 5)
- `rohan.iyer@gridmitra.in` (Hiranandani Heritage Heights CHS, Ola S1 Pro)

---

## Documentation

- [System Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [Database Schema](docs/database-schema.md)
- [Testing Report](docs/testing-report.md)
- [Demo & Scenario Walkthrough Guide](docs/demo-guide.md)
