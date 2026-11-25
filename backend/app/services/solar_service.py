from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.solar import SolarData
from backend.app.models.solar_credit_transaction import SolarCreditTransaction
from backend.app.models.resident import Resident
from backend.app.models.charger import Charger
from backend.app.models.charging_session import ChargingSession
from backend.app.models.society_setting import SocietySetting
from backend.app.models.audit_log import AuditLog
from backend.app.algorithms.solar_algorithm import compute_solar_metrics, calculate_credits_earned

class SolarService:
    @staticmethod
    def get_solar_status(society_id: int) -> Dict[str, Any]:
        society = db.session.get(Society, society_id)
        if not society:
            raise ValueError(f"Society {society_id} not found")

        if not society.solar_enabled:
            return compute_solar_metrics(
                solar_enabled=False,
                solar_capacity=0.0,
                current_generation=0.0,
                building_load=society.current_estimated_building_load,
                active_ev_charging_load=0.0,
            )

        # Get latest solar reading
        latest_solar = SolarData.query.filter_by(society_id=society_id).order_by(SolarData.timestamp.desc()).first()
        gen = latest_solar.generation if latest_solar else 0.0

        # Active EV load
        active_sessions = ChargingSession.query.join(Charger).filter(
            Charger.society_id == society_id,
            ChargingSession.status == "Charging"
        ).all()
        ev_load = sum(s.current_power or s.charger.power_rating for s in active_sessions)

        # Solar settings
        rate_setting = SocietySetting.query.filter_by(society_id=society_id, key="solar_credits_per_kwh").first()
        mult_setting = SocietySetting.query.filter_by(society_id=society_id, key="solar_credit_multiplier").first()
        rate = float(rate_setting.value) if rate_setting else 2.0
        mult = float(mult_setting.value) if mult_setting else 1.0

        metrics = compute_solar_metrics(
            solar_enabled=True,
            solar_capacity=society.solar_capacity,
            current_generation=gen,
            building_load=society.current_estimated_building_load,
            active_ev_charging_load=ev_load,
            solar_credits_per_kwh=rate,
            credit_multiplier=mult,
        )
        metrics["society_id"] = society.id
        metrics["society_name"] = society.society_name
        return metrics

    @staticmethod
    def get_solar_history(society_id: int, hours: int = 24) -> List[Dict[str, Any]]:
        since = datetime.now(timezone.utc) - timedelta(hours=hours)
        records = SolarData.query.filter(
            SolarData.society_id == society_id,
            SolarData.timestamp >= since
        ).order_by(SolarData.timestamp.asc()).all()
        return [r.to_dict() for r in records]

    @staticmethod
    def update_solar_settings(society_id: int, solar_enabled: bool, solar_capacity: float, user_id: int = None) -> Dict[str, Any]:
        society = db.session.get(Society, society_id)
        if not society:
            raise ValueError(f"Society {society_id} not found")

        society.solar_enabled = bool(solar_enabled)
        society.solar_capacity = float(solar_capacity) if solar_enabled else 0.0

        log = AuditLog(
            user_id=user_id,
            society_id=society.id,
            action="SOLAR_SETTINGS_UPDATED",
            description=f"Solar enabled: {society.solar_enabled}, capacity: {society.solar_capacity} kW.",
        )
        db.session.add(log)
        db.session.commit()

        return SolarService.get_solar_status(society_id)

    @staticmethod
    def get_resident_solar_credits(resident_id: int) -> Dict[str, Any]:
        resident = db.session.get(Resident, resident_id)
        if not resident:
            raise ValueError(f"Resident {resident_id} not found")

        transactions = SolarCreditTransaction.query.filter_by(resident_id=resident_id).order_by(SolarCreditTransaction.created_at.desc()).all()
        
        # Calculate total earned
        total_earned = sum(t.credits_earned for t in transactions if t.transaction_type == "EARNED")
        # CO2 saved estimate based on total earned (1 credit ~= 0.5 kWh solar used -> ~0.41 kg CO2)
        est_co2_kg = round(resident.solar_credit_balance * 0.41, 1)

        return {
            "resident_id": resident.id,
            "balance": resident.solar_credit_balance,
            "total_earned": round(total_earned, 2),
            "estimated_co2_avoided_kg": est_co2_kg,
            "transactions": [t.to_dict() for t in transactions],
        }

    @staticmethod
    def award_credits_for_session(session_id: int) -> float:
        session = db.session.get(ChargingSession, session_id)
        if not session or session.solar_energy_used <= 0:
            return 0.0

        credits = calculate_credits_earned(session.solar_energy_used)
        if credits > 0:
            tx = SolarCreditTransaction(
                resident_id=session.resident_id,
                session_id=session.id,
                credits_earned=credits,
                transaction_type="EARNED",
                description=f"Awarded for {session.solar_energy_used} kWh solar-assisted charging.",
            )
            db.session.add(tx)
            # Update resident balance
            session.resident.solar_credit_balance += credits
            db.session.commit()
        return credits
