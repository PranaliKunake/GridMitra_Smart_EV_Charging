import pytest
from datetime import datetime, timezone, timedelta

def get_auth_token(client, email="resident@gridmitra.in", password="Password@123"):
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return res.get_json()["data"]["access_token"]

def test_api_ev_crud(seeded_app, client):
    token = get_auth_token(client, "resident@gridmitra.in")
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Get EVs
    res = client.get("/api/v1/evs", headers=headers)
    assert res.status_code == 200
    evs = res.get_json()["data"]
    assert len(evs) >= 1

    # 2. Create EV
    new_ev = {
        "vehicle_name": "MG Comet EV",
        "vehicle_model": "Plush",
        "vehicle_type": "4W",
        "registration_number": "MH-01-AB-1234",
        "battery_capacity": 17.3,
        "current_battery_percentage": 60.0,
        "max_charging_rate": 3.3,
    }
    create_res = client.post("/api/v1/evs", json=new_ev, headers=headers)
    assert create_res.status_code == 201
    created_id = create_res.get_json()["data"]["id"]

    # 3. Update EV
    update_res = client.put(f"/api/v1/evs/{created_id}", json={"current_battery_percentage": 75.0}, headers=headers)
    assert update_res.status_code == 200
    assert update_res.get_json()["data"]["current_battery_percentage"] == 75.0

    # 4. Delete EV
    del_res = client.delete(f"/api/v1/evs/{created_id}", headers=headers)
    assert del_res.status_code == 200

def test_api_chargers_and_rbac(seeded_app, client):
    res_token = get_auth_token(client, "resident@gridmitra.in")
    admin_token = get_auth_token(client, "admin@gridmitra.in")

    # Resident can view chargers
    res = client.get("/api/v1/chargers", headers={"Authorization": f"Bearer {res_token}"})
    assert res.status_code == 200

    # Resident CANNOT create charger (RBAC check -> 403 Forbidden)
    post_res = client.post("/api/v1/chargers", json={
        "charger_name": "Unauthorized Charger",
        "location": "P1",
        "power_rating": 7.4,
    }, headers={"Authorization": f"Bearer {res_token}"})
    assert post_res.status_code == 403

    # Admin CAN create charger
    admin_post = client.post("/api/v1/chargers", json={
        "charger_name": "New Admin Bay",
        "location": "P1-Slot 19",
        "power_rating": 7.4,
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert admin_post.status_code == 201

def test_api_charging_and_sessions(seeded_app, client):
    token = get_auth_token(client, "resident@gridmitra.in")
    headers = {"Authorization": f"Bearer {token}"}

    # Get EVs
    ev_res = client.get("/api/v1/evs", headers=headers)
    ev_id = ev_res.get_json()["data"][0]["id"]

    now = datetime.now(timezone.utc)
    # Submit request
    req_res = client.post("/api/v1/charging/requests", json={
        "ev_id": ev_id,
        "current_battery": 40.0,
        "target_battery": 80.0,
        "departure_time": (now + timedelta(hours=4)).isoformat(),
        "urgency": "Normal",
        "charging_preference": "Balanced",
    }, headers=headers)
    assert req_res.status_code == 201
    req_id = req_res.get_json()["data"]["id"]

    # Start session
    start_res = client.post("/api/v1/sessions/start", json={"request_id": req_id}, headers=headers)
    assert start_res.status_code == 201
    sess_id = start_res.get_json()["data"]["id"]

    # Stop session
    stop_res = client.post(f"/api/v1/sessions/{sess_id}/stop", headers=headers)
    assert stop_res.status_code == 200
    assert stop_res.get_json()["data"]["status"] == "Completed"

def test_api_analytics_export_csv(seeded_app, client):
    admin_token = get_auth_token(client, "admin@gridmitra.in")
    res = client.get("/api/v1/analytics/export?society_id=1", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    assert "text/csv" in res.headers["Content-Type"]
    assert "Session ID" in res.text

def test_api_announcements_and_notifications(seeded_app, client):
    admin_token = get_auth_token(client, "admin@gridmitra.in")
    res_token = get_auth_token(client, "resident@gridmitra.in")

    # Admin creates announcement
    ann_res = client.post("/api/v1/admin/announcements", json={
        "title": "Scheduled Transformer Maintenance",
        "message": "Routine maintenance on Saturday from 2 PM to 4 PM.",
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert ann_res.status_code == 201

    # Resident gets notifications
    notif_res = client.get("/api/v1/notifications", headers={"Authorization": f"Bearer {res_token}"})
    assert notif_res.status_code == 200
    notifs = notif_res.get_json()["data"]
    assert any("Transformer" in n["title"] for n in notifs)
