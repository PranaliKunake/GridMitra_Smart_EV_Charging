import pytest
from backend.app.algorithms.capacity_algorithm import calculate_capacity_metrics
from backend.app.services.capacity_service import CapacityService

def test_capacity_status_thresholds():
    # 1. Normal state: 60 kW cap, 20 kW building, 10 kW reserve, 0 kW EV -> 30 kW avail
    m1 = calculate_capacity_metrics(
        sanctioned_load=80.0,
        configured_capacity=60.0,
        current_building_load=20.0,
        safety_reserve=10.0,
        active_ev_load=0.0,
    )
    assert m1["status"] == "Normal"
    assert m1["remaining_ev_capacity"] == 30.0

    # 2. High Load state: 60 kW cap, 38 kW building, 10 kW reserve, 7.4 kW EV -> 45.4 kW total (75.6% util)
    m2 = calculate_capacity_metrics(
        sanctioned_load=80.0,
        configured_capacity=60.0,
        current_building_load=38.0,
        safety_reserve=10.0,
        active_ev_load=7.4,
    )
    assert m2["status"] == "High Load"

    # 3. Capacity Limit Approaching state: building load near reserve limit
    m3 = calculate_capacity_metrics(
        sanctioned_load=80.0,
        configured_capacity=60.0,
        current_building_load=49.0,
        safety_reserve=10.0,
        active_ev_load=0.0,
    )
    assert m3["status"] == "Capacity Limit Approaching"
    assert m3["remaining_ev_capacity"] == 1.0

def test_capacity_service(seeded_app):
    with seeded_app.app_context():
        metrics = CapacityService.get_current_capacity(1)
        assert "remaining_ev_capacity" in metrics
        assert "capacity_utilization_pct" in metrics
        assert "status" in metrics
