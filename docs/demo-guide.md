# GridMitra Demo & Scenario Walkthrough Guide

## Quick Login Credentials (`Password@123`)

- **Resident:** `resident@gridmitra.in` (Aarav Mehta — Sea Breeze CHS, Flat A-402, Tata Nexon EV Max)
- **Society Admin:** `admin@gridmitra.in` (Rajesh Kulkarni — Society Secretary)
- **Simulation Operator:** `operator@gridmitra.in` (Dev Simulation Controller)

## 5-Minute Live Demo Flow

1. **Public Landing Page (`/`):** Explore the Grid-First, Solar-Optional energy flow diagram and click **Login**.
2. **Resident Workflow (`/resident/dashboard`):**
   - Use the **1-click Resident autofill** button on `/login`.
   - View live transformer headroom, submit a charging request on `/resident/request`, inspect your rank & explanation on `/resident/fairshare`, and test `/resident/emergency` (**EmergencyBoost**).
3. **Society Admin Workflow (`/admin/dashboard`):**
   - Log in as `admin@gridmitra.in`.
   - Inspect transformer utilization on `/admin/capacity`, 24-hour forecasts on `/admin/predict`, charger bays on `/admin/chargers`, and export CSV billing reports on `/admin/analytics`.
4. **Simulation Center (`/simulation`):**
   - Switch between **Small Society (50 flats, 3 chargers)** and **Large Society (200 flats, 20 chargers, 45 kWp Solar)**.
   - Trigger any of the **7 predefined scenarios** (Normal Evening, High Demand Surge, EmergencyBoost Override, Solar Available, Solar Disabled Pure Grid, Charger Outage, Peak Capacity Limit Approaching) and watch `EnergyFlowVisual` and the FairShare queue adapt in real time.
