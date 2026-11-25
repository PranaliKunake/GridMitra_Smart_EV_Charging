from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.charger import Charger
from backend.app.models.resident import Resident
from backend.app.models.ev import EV
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.charging_schedule import ChargingSchedule
from backend.app.models.charging_session import ChargingSession
from backend.app.models.notification import Notification
from backend.app.models.audit_log import AuditLog
from backend.app.services.capacity_service import CapacityService
from backend.app.services.fairshare_service import FairShareService

class EmergencyService:
    @staticmethod
    def evaluate_emergency_request(
        society_id: int,
        departure_time: datetime,
        current_battery: float,
        target_battery: float,
        battery_capacity: float,
    ) -> Dict[str, Any]:
        """
        Evaluates feasibility of EmergencyBoost before commitment.
        Calculates deliverable energy within electrical capacity and departure deadline.
        """
        now = datetime.now(timezone.utc)
        if departure_time.tzinfo is None:
            departure_time = departure_time.replace(tzinfo=timezone.utc)

        hours_available = max(0.0, (departure_time - now).total_seconds() / 3600.0)
        energy_needed = round(max(0.0, ((target_battery - current_battery) / 100.0) * battery_capacity), 2)

        # Check society electrical capacity
        cap = CapacityService.get_current_capacity(society_id)
        remaining_cap = cap["remaining_ev_capacity"]

        # Fast charger search (CCS2 DC 25kW or Type 2 AC 7.4kW)
        chargers = Charger.query.filter_by(society_id=society_id).all()
        best_charger = None
        for c in sorted(chargers, key=lambda x: x.power_rating, reverse=True):
            if c.connectivity_status == "Online":
                best_charger = c
                break

        assigned_power = min(best_charger.power_rating if best_charger else 7.4, remaining_cap if remaining_cap > 3.3 else 7.4)
        deliverable_energy = round(min(energy_needed, assigned_power * hours_available * 0.95), 2)
        achievable_battery = min(target_battery, round(current_battery + ((deliverable_energy / battery_capacity) * 100), 1))

        is_feasible = deliverable_energy >= (energy_needed * 0.6) and hours_available > 0.2

        impact_message = ""
        if remaining_cap < assigned_power:
            impact_message = f"EmergencyBoost will re-balance active bays: standard sessions will temporarily throttle to prioritize this emergency."
        else:
            impact_message = "Sufficient electrical capacity available; standard charging sessions will proceed uninterrupted."

        return {
            "is_feasible": is_feasible,
            "energy_needed_kwh": energy_needed,
            "deliverable_energy_kwh": deliverable_energy,
            "achievable_battery_pct": achievable_battery,
            "hours_available": round(hours_available, 2),
            "assigned_power_kw": assigned_power,
            "recommended_charger": best_charger.charger_name if best_charger else "Bay Fast Charger",
            "capacity_status": cap["status"],
            "impact_message": impact_message,
        }

    @staticmethod
    def request_emergency_boost(
        resident_id: int,
        ev_id: int,
        departure_time: datetime,
        current_battery: float,
        target_battery: float,
        reason: str = "Medical/Essential Emergency",
    ) -> Dict[str, Any]:
        """
        Creates an emergency charging request with highest priority,
        recalculates FairShare, and triggers resident notifications.
        """
        resident = db.session.get(Resident, resident_id)
        ev = db.session.get(EV, ev_id)
        if not resident or not ev:
            raise ValueError("Resident or EV not found")

        eval_res = EmergencyService.evaluate_emergency_request(
            society_id=resident.society_id,
            departure_time=departure_time,
            current_battery=current_battery,
            target_battery=target_battery,
            battery_capacity=ev.battery_capacity,
        )

        now = datetime.now(timezone.utc)
        energy_req = eval_res["deliverable_energy_kwh"] or 15.0

        # Create emergency request
        req = ChargingRequest(
            resident_id=resident.id,
            ev_id=ev.id,
            requested_energy=energy_req,
            current_battery=current_battery,
            target_battery=target_battery,
            departure_time=departure_time,
            urgency="Emergency",
            charging_preference="Fastest",
            notes=f"EMERGENCY BOOST: {reason}",
            status="Scheduled",
            priority_score=100.0,
            fairness_score=50.0,
            allocation_reason=f"EMERGENCY BOOST GRANTED: Departure in {eval_res['hours_available']}h. Feasible delivery: {energy_req} kWh.",
        )
        db.session.add(req)
        db.session.flush()

        # Allocate charger
        chargers = Charger.query.filter_by(society_id=resident.society_id).all()
        target_charger = next((c for c in chargers if c.status == "Available" and c.power_rating >= 7.4), None)
        if not target_charger:
            target_charger = next((c for c in chargers if c.status == "Available"), None)
        if not target_charger and chargers:
            # Preempt lowest priority scheduled or active session if necessary
            target_charger = chargers[0]

        if target_charger:
            req.assigned_charger_id = target_charger.id
            req.estimated_start = now
            req.estimated_completion = now + timedelta(hours=round(energy_req / target_charger.power_rating, 2))

            sched = ChargingSchedule(
                society_id=resident.society_id,
                request_id=req.id,
                charger_id=target_charger.id,
                scheduled_start=now,
                scheduled_end=req.estimated_completion,
                allocated_power=target_charger.power_rating,
                priority_score=100.0,
                status="Active",
                allocation_reason="EMERGENCY PRIORITY ALLOCATION",
            )
            db.session.add(sched)

        # Notify resident
        notif = Notification(
            user_id=resident.user_id,
            title="EmergencyBoost Activated",
            message=f"Emergency charging approved for {ev.vehicle_name}. Estimated {energy_req} kWh delivered before {departure_time.strftime('%H:%M')}.",
            category="Emergency",
        )
        db.session.add(notif)

        # Audit log
        al = AuditLog(
            user_id=resident.user_id,
            society_id=resident.society_id,
            action="EMERGENCY_BOOST_REQUESTED",
            description=f"EmergencyBoost activated by {resident.user.name} for {ev.vehicle_name}. Reason: {reason}",
        )
        db.session.add(al)
        db.session.commit()

        # Recalculate remaining schedule
        FairShareService.recalculate_schedule(resident.society_id, user_id=resident.user_id)

        return {
            "success": True,
            "request": req.to_dict(),
            "evaluation": eval_res,
            "message": "EmergencyBoost allocated successfully.",
        }

    @staticmethod
    def get_emergency_history(society_id: int) -> List[Dict[str, Any]]:
        requests = ChargingRequest.query.join(Resident).filter(
            Resident.society_id == society_id,
            ChargingRequest.urgency == "Emergency"
        ).order_by(ChargingRequest.created_at.desc()).all()
        return [r.to_dict() for r in requests]
