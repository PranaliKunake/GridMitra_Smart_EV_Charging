from datetime import datetime, timezone, timedelta
import pytest
from backend.app.extensions import db
from backend.app.services.emergency_service import EmergencyService
from backend.app.models.resident import Resident
from backend.app.models.charging_request import ChargingRequest

def test_emergency_evaluation():
    now = datetime.now(timezone.utc)
    res = EmergencyService.evaluate_emergency_request(
        society_id=1,
        departure_time=now + timedelta(hours=2),
        current_battery=15.0,
        target_battery=75.0,
        battery_capacity=40.5,
    )
    assert "deliverable_energy_kwh" in res
    assert "is_feasible" in res
    assert res["deliverable_energy_kwh"] > 0

def test_emergency_boost_activation(seeded_app):
    with seeded_app.app_context():
        now = datetime.now(timezone.utc)
        resident = Resident.query.first()
        ev = resident.evs[0]

        res = EmergencyService.request_emergency_boost(
            resident_id=resident.id,
            ev_id=ev.id,
            departure_time=now + timedelta(hours=1, minutes=30),
            current_battery=18.0,
            target_battery=80.0,
            reason="Hospital emergency trip",
        )
        assert res["success"] is True
        assert res["request"]["urgency"] == "Emergency"
        assert res["request"]["priority_score"] == 100.0

        # Verify request saved in db
        saved_req = db.session.get(ChargingRequest, res["request"]["id"])
        assert saved_req is not None
        assert saved_req.urgency == "Emergency"
