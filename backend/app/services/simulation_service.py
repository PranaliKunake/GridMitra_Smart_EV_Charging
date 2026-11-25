from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.charger import Charger
from backend.app.models.resident import Resident
from backend.app.models.ev import EV
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.charging_session import ChargingSession
from backend.app.models.charging_schedule import ChargingSchedule
from backend.app.models.energy_consumption import EnergyConsumption
from backend.app.models.solar import SolarData
from backend.app.models.notification import Notification
from backend.app.models.audit_log import AuditLog
from backend.app.services.fairshare_service import FairShareService
from backend.app.services.emergency_service import EmergencyService
from backend.app.services.capacity_service import CapacityService
from backend.app.seed.demo_data import seed_demo_data

# In-memory simulation state
_simulation_state = {
    "is_running": False,
    "speed": 1.0,
    "active_scenario": "SCENARIO_1_NORMAL_EVENING",
    "selected_profile": "SMALL_SOCIETY",  # "SMALL_SOCIETY" or "LARGE_SOCIETY"
    "last_updated": datetime.now(timezone.utc).isoformat(),
    "step_count": 0,
}

class SimulationService:
    @staticmethod
    def get_status(society_id: int = None) -> Dict[str, Any]:
        global _simulation_state
        # Find corresponding society
        society = None
        if society_id:
            society = db.session.get(Society, society_id)
        if not society:
            if _simulation_state["selected_profile"] == "LARGE_SOCIETY":
                society = Society.query.filter_by(number_of_flats=200).first()
            else:
                society = Society.query.filter_by(number_of_flats=50).first()

        if not society:
            society = Society.query.first()

        soc_id = society.id if society else 1
        cap = CapacityService.get_current_capacity(soc_id) if society else {}

        return {
            "simulation": _simulation_state,
            "active_society": {
                "id": society.id if society else None,
                "society_name": society.society_name if society else "N/A",
                "flats": society.number_of_flats if society else 0,
                "configured_capacity": society.configured_capacity if society else 0.0,
                "safety_reserve": society.safety_reserve if society else 0.0,
                "solar_enabled": society.solar_enabled if society else False,
            },
            "capacity_metrics": cap,
            "available_scenarios": [
                {"id": "SCENARIO_1_NORMAL_EVENING", "name": "Scenario 1 — Normal Evening Charging", "description": "Several residents submit requests. FairShare AI calculates optimal queue and charger allocation within capacity."},
                {"id": "SCENARIO_2_HIGH_DEMAND", "name": "Scenario 2 — High Demand Spike", "description": "Many simultaneous EV requests. Evaluates queue ranking, priority scoring, and strict protection of transformer capacity."},
                {"id": "SCENARIO_3_EMERGENCY_BOOST", "name": "Scenario 3 — EmergencyBoost", "description": "Resident with low battery has urgent departure. Priority override recalculates schedule safely without exceeding reserve."},
                {"id": "SCENARIO_4_SOLAR_AVAILABLE", "name": "Scenario 4 — Solar Available", "description": "Simulate solar generation peak (35 kW). Demonstrates SolarCredits, solar-assisted charging, and CO2 emissions saved."},
                {"id": "SCENARIO_5_SOLAR_UNAVAILABLE", "name": "Scenario 5 — Solar Unavailable (Grid-First)", "description": "Demonstrates pure Grid-First operation with solar disabled and zero fabricated telemetry."},
                {"id": "SCENARIO_6_CHARGER_FAILURE", "name": "Scenario 6 — Charger Failure & Outage", "description": "Simulates charger going offline. FairShare reallocates affected sessions and notifies impacted residents."},
                {"id": "SCENARIO_7_CAPACITY_LIMIT", "name": "Scenario 7 — Capacity Approaching Limit", "description": "Non-EV building load spikes. EV charging is throttled to preserve electrical safety reserve."},
            ],
            "available_profiles": [
                {"id": "SMALL_SOCIETY", "name": "Small Society (50 flats, 3 chargers)", "description": "Sea Breeze CHS, Prabhadevi. Grid-First retro-fit ready."},
                {"id": "LARGE_SOCIETY", "name": "Large Society (200 flats, 20 chargers)", "description": "Hiranandani Heritage Heights, Powai. Rooftop solar enabled."},
            ],
        }

    @staticmethod
    def start_simulation(speed: float = 1.0) -> Dict[str, Any]:
        global _simulation_state
        _simulation_state["is_running"] = True
        _simulation_state["speed"] = max(0.5, min(10.0, speed))
        _simulation_state["last_updated"] = datetime.now(timezone.utc).isoformat()
        return SimulationService.get_status()

    @staticmethod
    def pause_simulation() -> Dict[str, Any]:
        global _simulation_state
        _simulation_state["is_running"] = False
        _simulation_state["last_updated"] = datetime.now(timezone.utc).isoformat()
        return SimulationService.get_status()

    @staticmethod
    def reset_simulation() -> Dict[str, Any]:
        global _simulation_state
        seed_demo_data()
        _simulation_state["is_running"] = False
        _simulation_state["speed"] = 1.0
        _simulation_state["active_scenario"] = "SCENARIO_1_NORMAL_EVENING"
        _simulation_state["selected_profile"] = "SMALL_SOCIETY"
        _simulation_state["step_count"] = 0
        _simulation_state["last_updated"] = datetime.now(timezone.utc).isoformat()
        return SimulationService.get_status()

    @staticmethod
    def switch_profile(profile_id: str) -> Dict[str, Any]:
        global _simulation_state
        if profile_id not in ("SMALL_SOCIETY", "LARGE_SOCIETY"):
            raise ValueError("Profile must be SMALL_SOCIETY or LARGE_SOCIETY")
        _simulation_state["selected_profile"] = profile_id
        return SimulationService.get_status()

    @staticmethod
    def apply_scenario(scenario_id: str, society_id: int = None) -> Dict[str, Any]:
        """
        Executes one of the 7 predefined demonstration scenarios deterministically.
        """
        global _simulation_state
        _simulation_state["active_scenario"] = scenario_id
        now = datetime.now(timezone.utc)

        # Determine target society
        society = None
        if society_id:
            society = db.session.get(Society, society_id)
        if not society:
            if _simulation_state["selected_profile"] == "LARGE_SOCIETY" or scenario_id == "SCENARIO_4_SOLAR_AVAILABLE":
                society = Society.query.filter_by(number_of_flats=200).first()
                _simulation_state["selected_profile"] = "LARGE_SOCIETY"
            else:
                society = Society.query.filter_by(number_of_flats=50).first()

        soc_id = society.id

        if scenario_id == "SCENARIO_1_NORMAL_EVENING":
            # Normal Evening: ensure standard building load (28 kW) and normal schedule
            society.current_estimated_building_load = 28.0
            db.session.commit()
            FairShareService.recalculate_schedule(soc_id)

        elif scenario_id == "SCENARIO_2_HIGH_DEMAND":
            # High Demand: create 3 rapid simultaneous requests from residents
            society.current_estimated_building_load = 32.0
            residents = Resident.query.filter_by(society_id=soc_id).all()
            for r in residents[:3]:
                ev = r.evs[0] if r.evs else None
                if ev:
                    req = ChargingRequest(
                        resident_id=r.id,
                        ev_id=ev.id,
                        requested_energy=22.0,
                        current_battery=30.0,
                        target_battery=90.0,
                        departure_time=now + timedelta(hours=3),
                        urgency="High",
                        charging_preference="Balanced",
                        notes="Simulated Peak Demand surge",
                        status="Submitted",
                    )
                    db.session.add(req)
            db.session.commit()
            FairShareService.recalculate_schedule(soc_id)

        elif scenario_id == "SCENARIO_3_EMERGENCY_BOOST":
            # EmergencyBoost scenario: resident with critical battery needs immediate charge
            resident = Resident.query.filter_by(society_id=soc_id).first()
            if resident and resident.evs:
                ev = resident.evs[0]
                EmergencyService.request_emergency_boost(
                    resident_id=resident.id,
                    ev_id=ev.id,
                    departure_time=now + timedelta(hours=1, minutes=30),
                    current_battery=15.0,
                    target_battery=75.0,
                    reason="Medical Emergency at Lilavati Hospital",
                )

        elif scenario_id == "SCENARIO_4_SOLAR_AVAILABLE":
            # Solar available: ensure solar enabled, inject 35 kW generation
            society.solar_enabled = True
            society.solar_capacity = 45.0
            sd = SolarData(
                society_id=soc_id,
                generation=35.0,
                available_surplus=18.5,
                timestamp=now,
                source="Simulated Solar Inverter Peak",
                simulated=True,
            )
            db.session.add(sd)
            db.session.commit()
            FairShareService.recalculate_schedule(soc_id)

        elif scenario_id == "SCENARIO_5_SOLAR_UNAVAILABLE":
            # Pure Grid-First: disable solar cleanly
            society.solar_enabled = False
            society.solar_capacity = 0.0
            db.session.commit()
            FairShareService.recalculate_schedule(soc_id)

        elif scenario_id == "SCENARIO_6_CHARGER_FAILURE":
            # Charger failure: mark first active charger as Offline / Maintenance
            charger = Charger.query.filter_by(society_id=soc_id, status="Charging").first()
            if not charger:
                charger = Charger.query.filter_by(society_id=soc_id).first()
            if charger:
                charger.status = "Maintenance"
                charger.connectivity_status = "Offline"
                # Notify affected residents
                if charger.current_session_id:
                    sess = db.session.get(ChargingSession, charger.current_session_id)
                    if sess:
                        sess.status = "Faulted"
                        notif = Notification(
                            user_id=sess.resident.user_id,
                            title="Charger Outage Alert",
                            message=f"{charger.charger_name} encountered a hardware fault. FairShare is re-routing your session.",
                            category="Capacity",
                        )
                        db.session.add(notif)
                db.session.commit()
                FairShareService.recalculate_schedule(soc_id)

        elif scenario_id == "SCENARIO_7_CAPACITY_LIMIT":
            # Capacity Approaching Limit: spike building load to near limit
            # e.g., configured capacity 65 kW, safety reserve 12 kW -> load spikes to 51 kW!
            society.current_estimated_building_load = round(society.configured_capacity - society.safety_reserve - 1.5, 1)
            # Create warning notification
            admin = Resident.query.filter_by(society_id=soc_id).first()
            if admin:
                notif = Notification(
                    user_id=admin.user_id,
                    title="CRITICAL: Capacity Limit Approaching",
                    message=f"Building load spiked to {society.current_estimated_building_load} kW. EV charging restricted to protect safety reserve.",
                    category="Capacity",
                )
                db.session.add(notif)
            db.session.commit()
            FairShareService.recalculate_schedule(soc_id)

        # Log action
        log = AuditLog(
            society_id=soc_id,
            action="SIMULATION_SCENARIO_APPLIED",
            description=f"Applied demonstration scenario: {scenario_id}",
        )
        db.session.add(log)
        db.session.commit()

        return SimulationService.get_status(soc_id)
