from datetime import datetime, timezone, timedelta
import pytest
from backend.app.algorithms.fairshare_algorithm import compute_fairshare_score
from backend.app.algorithms.scheduling_algorithm import schedule_requests_within_capacity
from backend.app.services.fairshare_service import FairShareService

def test_fairshare_scoring_components():
    now = datetime.now(timezone.utc)
    # Emergency request with tight deadline
    res1 = compute_fairshare_score(
        urgency="Emergency",
        departure_time=now + timedelta(hours=1),
        requested_energy=20.0,
        current_battery=15.0,
        target_battery=80.0,
        created_at=now - timedelta(minutes=10),
        prior_sessions_count_this_week=0,
        now=now,
    )
    assert res1["priority_score"] >= 85.0
    assert "Emergency" in res1["allocation_reason"]

    # Normal request with 10h deadline
    res2 = compute_fairshare_score(
        urgency="Normal",
        departure_time=now + timedelta(hours=10),
        requested_energy=15.0,
        current_battery=55.0,
        target_battery=80.0,
        created_at=now,
        prior_sessions_count_this_week=3,
        now=now,
    )
    assert res2["priority_score"] < res1["priority_score"]

def test_fairshare_scheduling_never_exceeds_capacity():
    now = datetime.now(timezone.utc)
    # Available EV capacity is 10.0 kW
    remaining_cap = 10.0
    chargers = [
        {"id": 1, "charger_name": "Bay 1", "power_rating": 7.4, "status": "Available", "connectivity_status": "Online"},
        {"id": 2, "charger_name": "Bay 2", "power_rating": 7.4, "status": "Available", "connectivity_status": "Online"},
        {"id": 3, "charger_name": "Bay 3", "power_rating": 3.3, "status": "Available", "connectivity_status": "Online"},
    ]
    ranked_requests = [
        {"id": 101, "requested_energy": 20.0, "urgency": "High", "departure_time": now + timedelta(hours=3)},
        {"id": 102, "requested_energy": 25.0, "urgency": "Normal", "departure_time": now + timedelta(hours=4)},
        {"id": 103, "requested_energy": 10.0, "urgency": "Low", "departure_time": now + timedelta(hours=6)},
    ]

    sched_res = schedule_requests_within_capacity(
        ranked_requests=ranked_requests,
        chargers=chargers,
        remaining_ev_capacity=remaining_cap,
        now=now,
    )

    total_allocated_kw = sum(item["allocated_power"] for item in sched_res["scheduled"])
    assert total_allocated_kw <= remaining_cap
    assert len(sched_res["scheduled"]) >= 1
    assert len(sched_res["waiting"]) >= 1

def test_fairshare_service_recalculation(seeded_app):
    with seeded_app.app_context():
        res = FairShareService.recalculate_schedule(society_id=1)
        assert res["success"] is True
        assert "scheduled_count" in res
        assert "remaining_ev_capacity_kw" in res
