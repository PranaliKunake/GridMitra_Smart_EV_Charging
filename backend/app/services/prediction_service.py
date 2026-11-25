from datetime import datetime, timezone
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.ev import EV
from backend.app.models.resident import Resident
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.energy_consumption import EnergyConsumption
from backend.app.algorithms.prediction_algorithm import predict_ev_demand

class PredictionService:
    @staticmethod
    def get_demand_forecast(society_id: int) -> Dict[str, Any]:
        society = db.session.get(Society, society_id)
        if not society:
            raise ValueError(f"Society {society_id} not found")

        ev_count = EV.query.join(Resident).filter(Resident.society_id == society_id).count()
        active_requests_count = ChargingRequest.query.join(Resident).filter(
            Resident.society_id == society_id,
            ChargingRequest.status.in_(["Submitted", "Waiting", "Scheduled"])
        ).count()

        # Fetch recent historical loads
        history = EnergyConsumption.query.filter_by(society_id=society_id).order_by(EnergyConsumption.timestamp.desc()).limit(24).all()
        history_dicts = [h.to_dict() for h in history]

        forecast = predict_ev_demand(
            historical_hourly_loads=history_dicts,
            registered_evs_count=ev_count,
            configured_capacity=society.configured_capacity,
            active_requests_count=active_requests_count,
            solar_enabled=society.solar_enabled,
            now=datetime.now(timezone.utc),
        )
        forecast["society_id"] = society.id
        forecast["society_name"] = society.society_name
        forecast["registered_evs"] = ev_count
        forecast["configured_capacity"] = society.configured_capacity
        return forecast

    @staticmethod
    def get_peak_analysis(society_id: int) -> Dict[str, Any]:
        forecast = PredictionService.get_demand_forecast(society_id)
        return {
            "peak_hour": forecast["peak_hour"],
            "peak_demand_kw": forecast["peak_demand_kw"],
            "peak_alert": forecast["peak_alert"],
            "recommendations": forecast["recommendations"],
        }
