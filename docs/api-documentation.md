# GridMitra API Documentation

Base URL: `/api/v1`  
Standard response envelope:
```json
{
  "success": true,
  "data": {},
  "message": "Human-readable status",
  "errors": []
}
```

## Authentication (`/api/v1/auth`)
- `POST /auth/register` — Register a new user (`RESIDENT`, `SOCIETY_ADMIN`, `SIMULATION_OPERATOR`).
- `POST /auth/login` — Authenticate with `email` & `password`, returns `access_token`, `refresh_token`, `user`.
- `POST /auth/refresh` — Exchange refresh token for a new access token.
- `GET /auth/me` — Return the authenticated user and resident profile.

## Residents & EVs
- `GET /resident/dashboard` — Resident KPIs, active session, pending request, capacity summary.
- `GET /resident/profile` & `PUT /resident/profile` — View/update flat number, phone, parking slot.
- `GET /evs`, `POST /evs`, `GET /evs/:id`, `PUT /evs/:id`, `DELETE /evs/:id` — Manage EVs (Admin sees all society EVs).

## Chargers, Requests & Sessions
- `GET /chargers`, `POST /chargers`, `PUT /chargers/:id`, `DELETE /chargers/:id` — Charger bay inventory & status.
- `GET /charging/requests`, `POST /charging/requests`, `GET /charging/requests/:id`, `POST /charging/requests/:id/cancel`
- `GET /sessions`, `POST /sessions/start`, `POST /sessions/:id/pause`, `POST /sessions/:id/resume`, `POST /sessions/:id/stop`

## Intelligence & Control Engines
- `GET /capacity/current`, `GET /capacity/history?hours=24`, `PUT /capacity/settings`
- `GET /fairshare/queue`, `GET /fairshare/schedule`, `POST /fairshare/recalculate`, `GET /fairshare/explanation/:request_id`
- `POST /emergency/evaluate`, `POST /emergency/activate`
- `GET /predictions/demand`, `GET /predictions/peak`, `GET /predictions/recommendations`
- `GET /solar/current`, `GET /solar/history?hours=24`, `PUT /solar/settings`, `GET /solar/credits`, `GET /solar/credits/history`

## Admin, Analytics & Simulation
- `GET /admin/dashboard`, `GET /admin/residents`, `GET /admin/announcements`, `POST /admin/announcements`, `GET /admin/activity-logs`, `GET /admin/settings`, `PUT /admin/settings`
- `GET /analytics/overview`, `GET /analytics/energy?days=7`, `GET /analytics/chargers`, `GET /analytics/charging`, `GET /analytics/export` (CSV)
- `GET /notifications`, `PUT /notifications/:id/read`, `PUT /notifications/read-all`, `DELETE /notifications/:id`
- `GET /simulation/status`, `POST /simulation/start`, `POST /simulation/pause`, `POST /simulation/reset`, `POST /simulation/profile`, `POST /simulation/scenario`
