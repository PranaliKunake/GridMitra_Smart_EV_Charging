import pytest
from backend.app.algorithms.solar_algorithm import compute_solar_metrics, calculate_credits_earned
from backend.app.services.solar_service import SolarService

def test_solar_disabled_pure_grid_first():
    res = compute_solar_metrics(
        solar_enabled=False,
        solar_capacity=0.0,
        current_generation=0.0,
        building_load=25.0,
        active_ev_charging_load=10.0,
    )
    assert res["solar_enabled"] is False
    assert res["status"] == "Disabled"
    assert res["current_generation"] == 0.0
    assert "Grid-First" in res["message"]

def test_solar_enabled_with_surplus():
    res = compute_solar_metrics(
        solar_enabled=True,
        solar_capacity=45.0,
        current_generation=35.0,
        building_load=40.0,
        active_ev_charging_load=15.0,
        solar_credits_per_kwh=2.0,
        credit_multiplier=1.5,
    )
    assert res["solar_enabled"] is True
    assert res["available_surplus"] > 0
    assert res["estimated_co2_saved_kg"] > 0
    assert res["solar_credits_rate"] == 3.0

def test_solar_credits_calculation():
    credits = calculate_credits_earned(solar_assisted_kwh=10.0, solar_credits_per_kwh=2.0, multiplier=1.5)
    assert credits == 30.0

def test_solar_service(seeded_app):
    with seeded_app.app_context():
        # Society 1 is Small Society (solar disabled)
        s1 = SolarService.get_solar_status(1)
        assert s1["solar_enabled"] is False

        # Society 2 is Large Society (solar enabled)
        s2 = SolarService.get_solar_status(2)
        assert s2["solar_enabled"] is True
