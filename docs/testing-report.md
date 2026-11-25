# GridMitra Testing Report

## Automated Backend Test Suites (`backend/tests/`)

- `test_auth.py` — Registration, login, invalid credentials, token refresh, `/auth/me`, RBAC role guards.
- `test_models.py` — Schema integrity across all 17 SQLAlchemy models.
- `test_seed.py` — Idempotent seeding of Small Society (50 flats, 3 chargers) and Large Society (200 flats, 20 chargers, solar-enabled).
- `test_capacity.py` — Transformer capacity guard, safety reserve enforcement, and load status classification.
- `test_fairshare.py` — Deterministic FairShare scoring, anti-monopoly fairness, and `allocation_reason` generation.
- `test_emergencyboost.py` — EmergencyBoost feasibility evaluation and safe priority override.
- `test_prediction.py` — ChargePredict 24-hour demand curve and peak-window alerts.
- `test_solarcredit.py` — Solar-enabled surplus/credit calculation and clean `solar_enabled = False` handling.
- `test_simulation.py` — Profile switching and all 7 simulation scenarios (`SCENARIO_1` through `SCENARIO_7`).
- `test_api.py` — End-to-end API RBAC, EV CRUD, charging request submission, and session lifecycle.

## Frontend Build Verification

- `npx tsc --noEmit` — Strict TypeScript verification across all public, resident, admin, and simulation pages.
- `npm run build` — Production Vite bundle verification (`dist/`).
