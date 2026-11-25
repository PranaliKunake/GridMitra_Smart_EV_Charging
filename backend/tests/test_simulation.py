import pytest
from backend.app.services.simulation_service import SimulationService

def test_simulation_controls(seeded_app):
    with seeded_app.app_context():
        status = SimulationService.get_status()
        assert status["simulation"]["is_running"] is False

        # Start
        started = SimulationService.start_simulation(speed=2.0)
        assert started["simulation"]["is_running"] is True
        assert started["simulation"]["speed"] == 2.0

        # Pause
        paused = SimulationService.pause_simulation()
        assert paused["simulation"]["is_running"] is False

        # Profile Switch
        switched = SimulationService.switch_profile("LARGE_SOCIETY")
        assert switched["simulation"]["selected_profile"] == "LARGE_SOCIETY"
        assert switched["active_society"]["flats"] == 200

def test_all_7_simulation_scenarios(seeded_app):
    with seeded_app.app_context():
        scenarios = [
            "SCENARIO_1_NORMAL_EVENING",
            "SCENARIO_2_HIGH_DEMAND",
            "SCENARIO_3_EMERGENCY_BOOST",
            "SCENARIO_4_SOLAR_AVAILABLE",
            "SCENARIO_5_SOLAR_UNAVAILABLE",
            "SCENARIO_6_CHARGER_FAILURE",
            "SCENARIO_7_CAPACITY_LIMIT",
        ]
        for sc in scenarios:
            res = SimulationService.apply_scenario(sc)
            assert res["simulation"]["active_scenario"] == sc
            assert "capacity_metrics" in res
