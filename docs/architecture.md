# GridMitra Architecture

## 1. Design Principles

1. **Grid-First Foundation:** Every residential society operates within a fixed DISCOM sanctioned load and transformer capacity. GridMitra functions completely without solar hardware.
2. **Solar-Optional:** When `solar_enabled = True`, rooftop solar generation and surplus are factored into available EV headroom and SolarCredit rewards. When `solar_enabled = False`, the system operates cleanly in Pure Grid Mode.
3. **Retrofit-Ready:** Works with existing AC Type-2, Bharat AC-001, and 15A sockets without requiring transformer upgrades.
4. **Deterministic Engineering:** Capacity checks, FairShare AI scoring, EmergencyBoost feasibility, ChargePredict forecasting, and Simulation scenarios are deterministic and explainable.

## 2. Layered Backend Architecture (`backend/app/`)

- **Routes (`routes/`):** 15 Flask Blueprints mounted at `/api/v1/*` (with `/api/*` alias), protected by `@jwt_required` and `@roles_required(...)`. All responses follow `{ success, data, message, errors }`.
- **Services (`services/`):** Orchestrate database persistence, audit logging, notifications, and algorithm invocations (`capacity_service`, `fairshare_service`, `charging_service`, `emergency_service`, `prediction_service`, `solar_service`, `analytics_service`, `simulation_service`).
- **Algorithms (`algorithms/`):** Pure deterministic Python engines:
  - `capacity_algorithm.py` — Calculates `remaining_ev_capacity = configured_capacity - safety_reserve - current_building_load - active_ev_load + solar_surplus` and classifies load status (`Normal`, `Moderate Load`, `High Load`, `Capacity Limit Approaching`).
  - `fairshare_algorithm.py` — Computes weighted priority scores from urgency, departure deadline, energy required, wait time, and prior allocation fairness, emitting a human-readable `allocation_reason`.
  - `scheduling_algorithm.py` — Assigns charging slots across available chargers without exceeding `remaining_ev_capacity`.
  - `prediction_algorithm.py` — 24-hour time-of-day and day-of-week demand curve with peak-window alerts and off-peak recommendations.
  - `solar_algorithm.py` — Solar surplus routing, SolarCredit calculation, and CO₂ offset (`0.82 kg/kWh` India grid factor).
- **Models (`models/`):** 17 SQLAlchemy relational models backed by PostgreSQL or local SQLite.

## 3. Frontend Architecture (`frontend/src/`)

- **State Management:** Zustand stores (`useAuthStore`, `useSimulationStore`) + Axios instance (`services/api.ts`) with JWT bearer injection and automatic refresh-token retry.
- **Routing (`App.tsx`):** Role-guarded React Router v6 layout separating Public pages (`PublicLayout`), Resident portal (`/resident/*`), Society Admin portal (`/admin/*`), and Simulation Center (`/simulation`).
- **Telemetry & Visualization:** `EnergyFlowVisual` (4-node Grid/Solar/Building/EV live canvas), `ParkingMap` (interactive bay grid), and Recharts (`AreaChart`, `LineChart`, `BarChart`).
