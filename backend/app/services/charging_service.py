from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List, Optional
from backend.app.extensions import db
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.charging_session import ChargingSession
from backend.app.models.charging_schedule import ChargingSchedule
from backend.app.models.charger import Charger
from backend.app.models.resident import Resident
from backend.app.models.ev import EV
from backend.app.models.tariff import Tariff
from backend.app.models.notification import Notification
from backend.app.models.audit_log import AuditLog
from backend.app.services.fairshare_service import FairShareService
from backend.app.services.solar_service import SolarService

class ChargingService:
    @staticmethod
    def create_request(
        resident_id: int,
        ev_id: int,
        current_battery: float,
        target_battery: float,
        departure_time: datetime,
        urgency: str = "Normal",
        charging_preference: str = "Balanced",
        notes: str = None,
        assigned_charger_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        resident = db.session.get(Resident, resident_id)
        ev = db.session.get(EV, ev_id)
        if not resident or not ev:
            raise ValueError("Resident or EV not found")

        if departure_time.tzinfo is None:
            departure_time = departure_time.replace(tzinfo=timezone.utc)

        # Calculate requested energy in kWh
        battery_deficit_pct = max(5.0, target_battery - current_battery)
        requested_energy = round((battery_deficit_pct / 100.0) * ev.battery_capacity, 2)

        # Calculate estimated cost using current tariff
        tariff = Tariff.query.filter_by(society_id=resident.society_id, is_active=True).order_by(Tariff.effective_date.desc()).first()
        rate = tariff.rate_per_kwh if tariff else 11.5
        est_cost = round(requested_energy * rate, 2)

        req = ChargingRequest(
            resident_id=resident.id,
            ev_id=ev.id,
            requested_energy=requested_energy,
            current_battery=current_battery,
            target_battery=target_battery,
            departure_time=departure_time,
            urgency=urgency,
            charging_preference=charging_preference,
            notes=notes,
            assigned_charger_id=assigned_charger_id,
            estimated_cost=est_cost,
            status="Submitted",
        )
        db.session.add(req)
        db.session.flush()

        # Send notification to resident
        notif = Notification(
            user_id=resident.user_id,
            title="Charging Request Submitted",
            message=f"Request #{req.id} for {ev.vehicle_name} ({requested_energy} kWh) submitted to FairShare queue.",
            category="Charging",
        )
        db.session.add(notif)
        db.session.commit()

        # Automatically recalculate schedule to fit into queue
        FairShareService.recalculate_schedule(resident.society_id, user_id=resident.user_id)

        return req.to_dict()

    @staticmethod
    def cancel_request(request_id: int, user_id: int = None) -> Dict[str, Any]:
        req = db.session.get(ChargingRequest, request_id)
        if not req:
            raise ValueError(f"Request {request_id} not found")

        if req.status in ["Completed", "Cancelled"]:
            raise ValueError(f"Cannot cancel a request that is already {req.status}")

        req.status = "Cancelled"
        # If there was a scheduled entry, remove it
        if req.schedule:
            db.session.delete(req.schedule)

        # If charger was reserved/assigned, release it
        if req.assigned_charger and req.assigned_charger.status == "Reserved":
            req.assigned_charger.status = "Available"

        db.session.commit()

        # Recalculate schedule so next resident moves up
        FairShareService.recalculate_schedule(req.resident.society_id, user_id=user_id)

        return {"success": True, "message": "Charging request cancelled successfully."}

    @staticmethod
    def start_session(request_id: int, charger_id: Optional[int] = None, user_id: int = None) -> Dict[str, Any]:
        req = db.session.get(ChargingRequest, request_id)
        if not req:
            raise ValueError(f"Request {request_id} not found")

        # Pick charger
        charger = None
        if charger_id:
            charger = db.session.get(Charger, charger_id)
        if not charger and req.assigned_charger:
            charger = req.assigned_charger
        if not charger:
            charger = Charger.query.filter_by(society_id=req.resident.society_id, status="Available").first()
        if not charger:
            charger = Charger.query.filter_by(society_id=req.resident.society_id, connectivity_status="Online").first()
        if not charger:
            charger = Charger.query.filter_by(society_id=req.resident.society_id).first()

        if not charger:
            raise ValueError("No charger found for this society.")

        now = datetime.now(timezone.utc)
        session = ChargingSession(
            request_id=req.id,
            resident_id=req.resident_id,
            ev_id=req.ev_id,
            charger_id=charger.id,
            start_time=now,
            energy_delivered=0.0,
            cost=0.0,
            status="Charging",
            starting_battery_percentage=req.current_battery,
            current_power=min(charger.power_rating, req.ev.max_charging_rate),
            energy_source="Solar-Assisted" if req.resident.society.solar_enabled else "Grid",
        )
        db.session.add(session)
        db.session.flush()

        # Update charger status
        charger.status = "Charging"
        charger.current_session_id = session.id
        req.status = "Charging"
        req.assigned_charger_id = charger.id

        db.session.commit()
        return session.to_dict()

    @staticmethod
    def stop_session(session_id: int, user_id: int = None) -> Dict[str, Any]:
        session = db.session.get(ChargingSession, session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")

        if session.status == "Completed":
            return session.to_dict()

        now = datetime.now(timezone.utc)
        session.end_time = now
        session.status = "Completed"
        
        # Calculate delivered energy if simulated duration passed
        st = session.start_time.replace(tzinfo=timezone.utc) if session.start_time.tzinfo is None else session.start_time
        duration_hours = max(0.1, (now - st).total_seconds() / 3600.0)
        if session.energy_delivered <= 0:
            power = session.current_power or session.charger.power_rating
            session.energy_delivered = round(min(session.request.requested_energy if session.request else 20.0, power * duration_hours), 2)

        # Update battery on EV
        ev = session.ev
        if ev and ev.battery_capacity > 0:
            added_pct = (session.energy_delivered / ev.battery_capacity) * 100.0
            session.ending_battery_percentage = min(100.0, round(session.starting_battery_percentage + added_pct, 1))
            ev.current_battery_percentage = session.ending_battery_percentage

        # Cost calculation
        tariff = Tariff.query.filter_by(society_id=session.resident.society_id, is_active=True).first()
        rate = tariff.rate_per_kwh if tariff else 11.5
        session.cost = round(session.energy_delivered * rate, 2)

        # Solar credit calculation if solar-assisted
        if session.resident.society.solar_enabled:
            session.solar_energy_used = round(session.energy_delivered * 0.4, 2)
            SolarService.award_credits_for_session(session.id)

        # Release charger
        charger = session.charger
        if charger:
            charger.status = "Available"
            charger.current_session_id = None

        if session.request:
            session.request.status = "Completed"

        # Notification
        notif = Notification(
            user_id=session.resident.user_id,
            title="Charging Session Completed",
            message=f"Session #{session.id} finished. Delivered {session.energy_delivered} kWh (INR {session.cost}). Battery now {session.ending_battery_percentage}%.",
            category="Charging",
        )
        db.session.add(notif)
        db.session.commit()

        # Recalculate schedule to free bay for next in queue
        FairShareService.recalculate_schedule(session.resident.society_id, user_id=user_id)

        return session.to_dict()

    @staticmethod
    def pause_session(session_id: int) -> Dict[str, Any]:
        session = db.session.get(ChargingSession, session_id)
        if not session or session.status != "Charging":
            raise ValueError("Active charging session not found")
        session.status = "Paused"
        session.current_power = 0.0
        db.session.commit()
        return session.to_dict()

    @staticmethod
    def resume_session(session_id: int) -> Dict[str, Any]:
        session = db.session.get(ChargingSession, session_id)
        if not session or session.status != "Paused":
            raise ValueError("Paused charging session not found")
        session.status = "Charging"
        session.current_power = min(session.charger.power_rating, session.ev.max_charging_rate)
        db.session.commit()
        return session.to_dict()
