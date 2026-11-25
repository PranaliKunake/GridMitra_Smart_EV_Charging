from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.charger import Charger
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.charging_schedule import ChargingSchedule
from backend.app.models.charging_session import ChargingSession
from backend.app.models.society_setting import SocietySetting
from backend.app.models.resident import Resident
from backend.app.models.audit_log import AuditLog
from backend.app.algorithms.fairshare_algorithm import compute_fairshare_score
from backend.app.algorithms.scheduling_algorithm import schedule_requests_within_capacity
from backend.app.services.capacity_service import CapacityService

class FairShareService:
    @staticmethod
    def get_society_weights(society_id: int) -> Dict[str, float]:
        settings = SocietySetting.query.filter_by(society_id=society_id, category="FAIRSHARE").all()
        s_map = {s.key: float(s.value) for s in settings}
        return {
            "urgency": s_map.get("fairshare_urgency_weight", 0.35),
            "deadline": s_map.get("fairshare_deadline_weight", 0.25),
            "energy": s_map.get("fairshare_energy_weight", 0.15),
            "wait_time": s_map.get("fairshare_wait_time_weight", 0.15),
            "fairness": s_map.get("fairshare_fairness_weight", 0.10),
        }

    @staticmethod
    def get_fairshare_queue(society_id: int) -> List[Dict[str, Any]]:
        weights = FairShareService.get_society_weights(society_id)
        now = datetime.now(timezone.utc)

        # Get active requests (Submitted, Waiting, Scheduled, Charging)
        active_requests = ChargingRequest.query.join(Resident).filter(
            Resident.society_id == society_id,
            ChargingRequest.status.in_(["Submitted", "Waiting", "Scheduled", "Charging"])
        ).all()

        queue_items = []
        for req in active_requests:
            # Count prior sessions for this resident this week
            week_ago = now - timedelta(days=7)
            prior_count = ChargingSession.query.filter(
                ChargingSession.resident_id == req.resident_id,
                ChargingSession.start_time >= week_ago,
                ChargingSession.status == "Completed"
            ).count()

            score_res = compute_fairshare_score(
                urgency=req.urgency,
                departure_time=req.departure_time,
                requested_energy=req.requested_energy,
                current_battery=req.current_battery,
                target_battery=req.target_battery,
                created_at=req.created_at,
                prior_sessions_count_this_week=prior_count,
                weights=weights,
                now=now,
            )

            # Update scores on request model if changed
            req.fairness_score = score_res["fairness_score"]
            req.priority_score = score_res["priority_score"]
            if not req.allocation_reason or req.status in ["Submitted", "Waiting"]:
                req.allocation_reason = score_res["allocation_reason"]

            d = req.to_dict()
            d["scores"] = score_res
            queue_items.append(d)

        # Sort queue by priority score descending (Emergency and urgent first)
        queue_items.sort(key=lambda x: x.get("priority_score", 0.0), reverse=True)
        for idx, item in enumerate(queue_items, 1):
            item["queue_position"] = idx

        db.session.commit()
        return queue_items

    @staticmethod
    def recalculate_schedule(society_id: int, user_id: int = None) -> Dict[str, Any]:
        """
        Recalculates the FairShare schedule for the entire society.
        Ensures electrical capacity limits and safety reserves are strictly respected.
        """
        now = datetime.now(timezone.utc)
        cap = CapacityService.get_current_capacity(society_id)
        remaining_ev_capacity = cap["remaining_ev_capacity"]

        # Fetch all chargers for society
        chargers = Charger.query.filter_by(society_id=society_id).all()
        chargers_dicts = [c.to_dict() for c in chargers]

        # Fetch ranked requests
        queue = FairShareService.get_fairshare_queue(society_id)
        # Filter for requests needing scheduling (Submitted or Waiting or Scheduled)
        unsettled = [r for r in queue if r["status"] in ["Submitted", "Waiting", "Scheduled"]]

        schedule_result = schedule_requests_within_capacity(
            ranked_requests=unsettled,
            chargers=chargers_dicts,
            remaining_ev_capacity=remaining_ev_capacity,
            now=now,
        )

        # Clear existing non-active schedules
        ChargingSchedule.query.filter(
            ChargingSchedule.society_id == society_id,
            ChargingSchedule.status.in_(["Scheduled"])
        ).delete()

        # Apply new scheduled items to database
        for item in schedule_result["scheduled"]:
            req_id = item["request_id"]
            req = db.session.get(ChargingRequest, req_id)
            if req:
                req.status = "Scheduled"
                req.assigned_charger_id = item["charger_id"]
                req.estimated_start = item["scheduled_start"]
                req.estimated_completion = item["scheduled_end"]
                req.allocation_reason = item["allocation_reason"]

                # Save new schedule
                new_sched = ChargingSchedule(
                    society_id=society_id,
                    request_id=req.id,
                    charger_id=item["charger_id"],
                    scheduled_start=item["scheduled_start"],
                    scheduled_end=item["scheduled_end"],
                    allocated_power=item["allocated_power"],
                    priority_score=req.priority_score,
                    status="Scheduled",
                    allocation_reason=item["allocation_reason"],
                )
                db.session.add(new_sched)

        # Apply waiting status
        for wait_item in schedule_result["waiting"]:
            req = db.session.get(ChargingRequest, wait_item["request_id"])
            if req:
                req.status = "Waiting"
                req.assigned_charger_id = None
                req.allocation_reason = wait_item["allocation_reason"]

        log = AuditLog(
            user_id=user_id,
            society_id=society_id,
            action="FAIRSHARE_SCHEDULE_RECALCULATED",
            description=f"FairShare recalculated schedule: {len(schedule_result['scheduled'])} scheduled, {len(schedule_result['waiting'])} queued.",
        )
        db.session.add(log)
        db.session.commit()

        return {
            "success": True,
            "scheduled_count": len(schedule_result["scheduled"]),
            "waiting_count": len(schedule_result["waiting"]),
            "remaining_ev_capacity_kw": schedule_result["remaining_capacity_after_schedule"],
            "schedule": schedule_result["scheduled"],
            "waiting": schedule_result["waiting"],
        }

    @staticmethod
    def get_fairshare_schedule(society_id: int) -> List[Dict[str, Any]]:
        schedules = ChargingSchedule.query.filter_by(society_id=society_id).order_by(ChargingSchedule.scheduled_start.asc()).all()
        return [s.to_dict() for s in schedules]

    @staticmethod
    def get_request_explanation(request_id: int) -> Dict[str, Any]:
        req = db.session.get(ChargingRequest, request_id)
        if not req:
            raise ValueError(f"Request {request_id} not found")

        weights = FairShareService.get_society_weights(req.resident.society_id)
        now = datetime.now(timezone.utc)
        week_ago = now - timedelta(days=7)
        prior_count = ChargingSession.query.filter(
            ChargingSession.resident_id == req.resident_id,
            ChargingSession.start_time >= week_ago,
            ChargingSession.status == "Completed"
        ).count()

        scores = compute_fairshare_score(
            urgency=req.urgency,
            departure_time=req.departure_time,
            requested_energy=req.requested_energy,
            current_battery=req.current_battery,
            target_battery=req.target_battery,
            created_at=req.created_at,
            prior_sessions_count_this_week=prior_count,
            weights=weights,
            now=now,
        )

        return {
            "request_id": req.id,
            "resident_name": req.resident.user.name,
            "vehicle_name": req.ev.vehicle_name,
            "current_status": req.status,
            "priority_score": scores["priority_score"],
            "component_scores": {
                "urgency": {"score": scores["urgency_score"], "weight": weights["urgency"]},
                "deadline": {"score": scores["deadline_score"], "weight": weights["deadline"], "hours_to_departure": scores["hours_to_departure"]},
                "energy_deficit": {"score": scores["energy_score"], "weight": weights["energy"]},
                "wait_time": {"score": scores["wait_time_score"], "weight": weights["wait_time"]},
                "fairness_anti_monopoly": {"score": scores["fairness_score"], "weight": weights["fairness"], "sessions_this_week": prior_count},
            },
            "allocation_reason": scores["allocation_reason"],
        }
