from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any

def schedule_requests_within_capacity(
    ranked_requests: List[Dict[str, Any]],
    chargers: List[Dict[str, Any]],
    remaining_ev_capacity: float,
    now: datetime = None,
) -> Dict[str, Any]:
    """
    Deterministic scheduler that assigns ranked EV requests to compatible chargers
    without exceeding remaining available electrical capacity or violating charger power ratings.
    """
    if now is None:
        now = datetime.now(timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)

    scheduled = []
    waiting = []
    unable_to_schedule = []

    available_capacity_pool = remaining_ev_capacity
    # Identify available chargers
    available_chargers = [c for c in chargers if c.get("status") in ("Available", "Reserved") and c.get("connectivity_status") == "Online"]
    occupied_chargers = [c for c in chargers if c.get("status") == "Charging"]

    # Sort available chargers (fastest first for high priority, or matched to request)
    available_chargers.sort(key=lambda c: c.get("power_rating", 7.4), reverse=True)

    for req in ranked_requests:
        req_id = req["id"]
        req_energy = float(req.get("requested_energy", 15.0))
        urgency = req.get("urgency", "Normal")
        departure_time = req.get("departure_time")
        if isinstance(departure_time, str):
            try:
                departure_time = datetime.fromisoformat(departure_time)
            except Exception:
                departure_time = now + timedelta(hours=4)
        if departure_time and departure_time.tzinfo is None:
            departure_time = departure_time.replace(tzinfo=timezone.utc)

        # Check if any available charger can accommodate
        assigned_charger = None
        for chg in available_chargers:
            chg_power = float(chg.get("power_rating", 7.4))
            # Check capacity constraint
            if chg_power <= available_capacity_pool:
                assigned_charger = chg
                break

        if assigned_charger:
            # Allocate to this charger
            chg_power = float(assigned_charger.get("power_rating", 7.4))
            available_capacity_pool -= chg_power
            available_chargers.remove(assigned_charger)

            # Calculate charging duration in hours: Energy / Power (with 10% tapering overhead)
            charge_hours = round((req_energy / chg_power) * 1.1, 2)
            start_time = now + timedelta(minutes=5)
            completion_time = start_time + timedelta(hours=charge_hours)

            scheduled.append({
                "request_id": req_id,
                "charger_id": assigned_charger["id"],
                "charger_name": assigned_charger.get("charger_name"),
                "allocated_power": chg_power,
                "scheduled_start": start_time,
                "scheduled_end": completion_time,
                "duration_hours": charge_hours,
                "status": "Scheduled",
                "allocation_reason": f"Allocated to {assigned_charger.get('charger_name')} ({chg_power} kW). Estimated {charge_hours}h duration.",
                "fits_departure": completion_time <= departure_time if departure_time else True,
            })
        else:
            # Cannot schedule right now due to charger unavailability or capacity constraint
            reason = "Awaiting available charger and electrical capacity slot"
            if available_capacity_pool < 3.3:
                reason = "Queued: Society EV electrical capacity limit reached. Waiting for active sessions to finish."
            elif not available_chargers:
                reason = "Queued: All compatible charging bays currently occupied."

            waiting.append({
                "request_id": req_id,
                "status": "Waiting",
                "queue_position": len(waiting) + 1,
                "allocation_reason": reason,
                "remaining_pool_kw": round(available_capacity_pool, 2),
            })

    return {
        "scheduled": scheduled,
        "waiting": waiting,
        "unable_to_schedule": unable_to_schedule,
        "remaining_capacity_after_schedule": max(0.0, round(available_capacity_pool, 2)),
    }
