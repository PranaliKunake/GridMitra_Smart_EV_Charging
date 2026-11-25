import io
import csv
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.charger import Charger
from backend.app.models.charging_session import ChargingSession
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.energy_consumption import EnergyConsumption
from backend.app.models.resident import Resident

class AnalyticsService:
    @staticmethod
    def get_overview(society_id: int) -> Dict[str, Any]:
        society = db.session.get(Society, society_id)
        if not society:
            raise ValueError(f"Society {society_id} not found")

        total_chargers = Charger.query.filter_by(society_id=society_id).count()
        available_chargers = Charger.query.filter_by(society_id=society_id, status="Available").count()
        active_sessions = ChargingSession.query.join(Charger).filter(
            Charger.society_id == society_id,
            ChargingSession.status == "Charging"
        ).count()
        waiting_requests = ChargingRequest.query.join(Resident).filter(
            Resident.society_id == society_id,
            ChargingRequest.status.in_(["Submitted", "Waiting"])
        ).count()

        # Monthly total energy delivered & cost
        month_ago = datetime.now(timezone.utc) - timedelta(days=30)
        recent_sessions = ChargingSession.query.join(Charger).filter(
            Charger.society_id == society_id,
            ChargingSession.start_time >= month_ago
        ).all()

        total_kwh = sum(s.energy_delivered for s in recent_sessions)
        total_cost = sum(s.cost for s in recent_sessions)
        solar_kwh = sum(s.solar_energy_used for s in recent_sessions)

        return {
            "total_chargers": total_chargers,
            "available_chargers": available_chargers,
            "active_sessions": active_sessions,
            "waiting_requests": waiting_requests,
            "monthly_energy_delivered_kwh": round(total_kwh, 1),
            "monthly_charging_cost_inr": round(total_cost, 2),
            "monthly_solar_kwh": round(solar_kwh, 1),
            "solar_percentage": round((solar_kwh / total_kwh * 100), 1) if total_kwh > 0 else 0.0,
            "co2_avoided_kg": round(solar_kwh * 0.82, 1),
        }

    @staticmethod
    def get_energy_analytics(society_id: int, days: int = 7) -> List[Dict[str, Any]]:
        since = datetime.now(timezone.utc) - timedelta(days=days)
        records = EnergyConsumption.query.filter(
            EnergyConsumption.society_id == society_id,
            EnergyConsumption.timestamp >= since
        ).order_by(EnergyConsumption.timestamp.asc()).all()
        return [r.to_dict() for r in records]

    @staticmethod
    def get_charger_utilization(society_id: int) -> List[Dict[str, Any]]:
        chargers = Charger.query.filter_by(society_id=society_id).all()
        out = []
        for c in chargers:
            sessions_count = ChargingSession.query.filter_by(charger_id=c.id).count()
            total_kwh = sum(s.energy_delivered for s in c.sessions)
            utilization_rate = round(min(100.0, (sessions_count / 15.0) * 100), 1)
            out.append({
                "charger_id": c.id,
                "charger_name": c.charger_name,
                "power_rating": c.power_rating,
                "charger_type": c.charger_type,
                "status": c.status,
                "total_sessions": sessions_count,
                "total_kwh_delivered": round(total_kwh, 1),
                "utilization_rate_pct": utilization_rate,
            })
        return out

    @staticmethod
    def export_sessions_csv(society_id: int) -> str:
        sessions = ChargingSession.query.join(Charger).filter(
            Charger.society_id == society_id
        ).order_by(ChargingSession.start_time.desc()).all()

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Session ID", "Resident Name", "Flat Number", "Vehicle Name",
            "Charger Name", "Start Time", "End Time", "Energy Delivered (kWh)",
            "Cost (INR)", "Status", "Energy Source", "Solar Energy (kWh)"
        ])

        for s in sessions:
            writer.writerow([
                s.id,
                s.resident.user.name if s.resident and s.resident.user else "N/A",
                s.resident.flat_number if s.resident else "N/A",
                s.ev.vehicle_name if s.ev else "N/A",
                s.charger.charger_name if s.charger else "N/A",
                s.start_time.isoformat() if s.start_time else "",
                s.end_time.isoformat() if s.end_time else "",
                round(s.energy_delivered, 2),
                round(s.cost, 2),
                s.status,
                s.energy_source,
                round(s.solar_energy_used, 2),
            ])

        return output.getvalue()
