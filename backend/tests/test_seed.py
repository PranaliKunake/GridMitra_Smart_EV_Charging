import pytest
from backend.app.models import (
    User, Society, Charger, EV, ChargingRequest,
    ChargingSession, MeterReading, Tariff
)

def test_seed_demo_data(seeded_app, client):
    with seeded_app.app_context():
        # Check societies
        societies = Society.query.all()
        assert len(societies) == 2
        soc_names = [s.society_name for s in societies]
        assert "Sea Breeze Co-operative Housing Society" in soc_names
        assert "Hiranandani Heritage Heights CHS" in soc_names

        # Check chargers
        chargers = Charger.query.all()
        assert len(chargers) == 23  # 3 in small + 20 in large

        # Check users
        users = User.query.all()
        assert len(users) >= 5

        # Check credentials: test login for all 3 roles
        roles_to_test = [
            ("admin@gridmitra.in", "Password@123", "SOCIETY_ADMIN"),
            ("resident@gridmitra.in", "Password@123", "RESIDENT"),
            ("operator@gridmitra.in", "Password@123", "SIMULATION_OPERATOR"),
        ]

        for email, password, role in roles_to_test:
            res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
            assert res.status_code == 200, f"Login failed for {email}"
            body = res.get_json()
            assert body["success"] is True
            assert body["data"]["user"]["role"] == role
            assert "access_token" in body["data"]

        # Check EVs
        evs = EV.query.all()
        assert len(evs) >= 4

        # Check sessions
        sessions = ChargingSession.query.all()
        assert len(sessions) >= 4

        # Check tariffs
        tariffs = Tariff.query.all()
        assert len(tariffs) >= 2
