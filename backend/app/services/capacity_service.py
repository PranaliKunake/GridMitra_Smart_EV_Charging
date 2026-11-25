from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.charger import Charger
from backend.app.models.charging_session import ChargingSession
from backend.app.models.energy_consumption import EnergyConsumption
from backend.app.models.meter_reading import MeterReading
from backend.app.models.audit_log import AuditLog
from backend.app.algorithms.capacity_algorithm import calculate_capacity_metrics

class CapacityService:
    @staticmethod
    def get_current_capacity(society_id: int) -> Dict[str, Any]:
        society = db.session.get(Society, society_id)
        if not society:
            raise ValueError(f"Society {society_id} not found")

        # Active EV load is sum of power from all currently Charging sessions
        active_sessions = ChargingSession.query.join(Charger).filter(
            Charger.society_id == society_id,
            ChargingSession.status == "Charging"
        ).all()
        active_ev_load = sum(s.current_power or s.charger.power_rating for s in active_sessions)

        # Solar contribution if enabled
        solar_contribution = 0.0
        if society.solar_enabled and society.solar_capacity > 0:
            now_hour = datetime.now(timezone.utc).hour
            if 8 <= now_hour <= 17:
                solar_contribution = round(society.solar_capacity * 0.65, 1)

        metrics = calculate_capacity_metrics(
            sanctioned_load=society.sanctioned_load,
            configured_capacity=society.configured_capacity,
            current_building_load=society.current_estimated_building_load,
            safety_reserve=society.safety_reserve,
            active_ev_load=active_ev_load,
            solar_contribution=solar_contribution,
        )
        metrics["society_id"] = society.id
        metrics["society_name"] = society.society_name
        metrics["active_sessions_count"] = len(active_sessions)
        return metrics

    @staticmethod
    def get_capacity_history(society_id: int, hours: int = 24) -> List[Dict[str, Any]]:
        since = datetime.now(timezone.utc) - timedelta(hours=hours)
        records = EnergyConsumption.query.filter(
            EnergyConsumption.society_id == society_id,
            EnergyConsumption.timestamp >= since
        ).order_by(EnergyConsumption.timestamp.asc()).all()

        if not records:
            # Fallback to current metrics if no historical points
            current = CapacityService.get_current_capacity(society_id)
            return [{
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "building_load": current["current_building_load"],
                "ev_load": current["active_ev_load"],
                "total_load": current["current_total_load"],
                "available_capacity": current["remaining_ev_capacity"],
                "solar_contribution": current["solar_contribution"],
            }]
        return [r.to_dict() for r in records]

    @staticmethod
    def update_capacity_settings(society_id: int, configured_capacity: float, safety_reserve: float, user_id: int = None) -> Dict[str, Any]:
        society = db.session.get(Society, society_id)
        if not society:
            raise ValueError(f"Society {society_id} not found")

        if configured_capacity > society.sanctioned_load:
            raise ValueError("Configured capacity cannot exceed Sanctioned Load from DISCOM.")

        if safety_reserve >= configured_capacity:
            raise ValueError("Safety reserve must be strictly less than configured capacity.")

        old_cap = society.configured_capacity
        old_res = society.safety_reserve
        society.configured_capacity = float(configured_capacity)
        society.safety_reserve = float(safety_reserve)

        # Record audit log
        log = AuditLog(
            user_id=user_id,
            society_id=society.id,
            action="CAPACITY_SETTINGS_UPDATED",
            description=f"Capacity updated from {old_cap}kW (Reserve {old_res}kW) to {society.configured_capacity}kW (Reserve {society.safety_reserve}kW).",
        )
        db.session.add(log)
        db.session.commit()

        return CapacityService.get_current_capacity(society_id)
