from datetime import datetime, timezone
from typing import Dict, Any, List

def compute_fairshare_score(
    urgency: str,
    departure_time: datetime,
    requested_energy: float,
    current_battery: float,
    target_battery: float,
    created_at: datetime,
    prior_sessions_count_this_week: int = 0,
    weights: Dict[str, float] = None,
    now: datetime = None,
) -> Dict[str, Any]:
    """
    Deterministic FairShare AI scoring engine.
    Computes component scores (0-100) and weighted final score.
    Generates a clear, transparent human-readable explanation for residents and admins.
    """
    if now is None:
        now = datetime.now(timezone.utc)

    if weights is None:
        weights = {
            "urgency": 0.35,
            "deadline": 0.25,
            "energy": 0.15,
            "wait_time": 0.15,
            "fairness": 0.10,
        }

    # 1. Urgency Component (0 - 100)
    urgency_map = {
        "Emergency": 100.0,
        "High": 75.0,
        "Normal": 50.0,
        "Low": 25.0,
    }
    urgency_score = urgency_map.get(urgency, 50.0)

    # 2. Deadline Urgency (0 - 100)
    # The fewer hours until departure, the higher the score
    if departure_time.tzinfo is None:
        # assume UTC if naive
        departure_time = departure_time.replace(tzinfo=timezone.utc)
    
    hours_to_departure = (departure_time - now).total_seconds() / 3600.0
    if hours_to_departure <= 1.0:
        deadline_score = 100.0
    elif hours_to_departure <= 2.5:
        deadline_score = 90.0
    elif hours_to_departure <= 4.0:
        deadline_score = 75.0
    elif hours_to_departure <= 8.0:
        deadline_score = 55.0
    elif hours_to_departure <= 12.0:
        deadline_score = 35.0
    else:
        deadline_score = max(10.0, 100.0 - (hours_to_departure * 5.0))

    # 3. Energy Requirement & Battery Deficit Component (0 - 100)
    # Low current battery percentage needs urgent top-up
    battery_deficit = max(0.0, target_battery - current_battery)
    if current_battery <= 20.0:
        battery_crit_bonus = 30.0
    elif current_battery <= 35.0:
        battery_crit_bonus = 15.0
    else:
        battery_crit_bonus = 0.0
    energy_score = min(100.0, (battery_deficit * 0.7) + battery_crit_bonus)

    # 4. Wait Time Fairness Component (0 - 100)
    # Residents waiting longer in queue receive higher score to avoid starvation
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    wait_minutes = max(0.0, (now - created_at).total_seconds() / 60.0)
    wait_time_score = min(100.0, 20.0 + (wait_minutes * 1.5))

    # 5. Prior Allocation Anti-Monopoly Fairness (0 - 100)
    # Residents with fewer charging sessions this week get a fairness bonus
    # 0 prior sessions = 100 score; 5+ sessions = 20 score
    fairness_score = max(15.0, 100.0 - (prior_sessions_count_this_week * 16.0))

    # Total Weighted Score
    if urgency == "Emergency":
        total_priority = 100.0
    else:
        w_u = weights.get("urgency", 0.35)
        w_d = weights.get("deadline", 0.25)
        w_e = weights.get("energy", 0.15)
        w_w = weights.get("wait_time", 0.15)
        w_f = weights.get("fairness", 0.10)
        
        total_priority = (
            (urgency_score * w_u) +
            (deadline_score * w_d) +
            (energy_score * w_e) +
            (wait_time_score * w_w) +
            (fairness_score * w_f)
        )
        total_priority = round(min(100.0, max(0.0, total_priority)), 2)

    # Generate Human-Readable Allocation Reason
    reasons = []
    if urgency == "Emergency":
        reasons.append("Emergency priority override requested")
    elif urgency == "High":
        reasons.append("High urgency stated")

    if hours_to_departure <= 3.0:
        reasons.append(f"Imminent departure in {round(hours_to_departure, 1)}h")
    elif hours_to_departure <= 8.0:
        reasons.append(f"Departure in {round(hours_to_departure, 1)}h")

    if current_battery <= 25.0:
        reasons.append(f"Critical battery level at {round(current_battery, 0)}%")

    if wait_minutes >= 30:
        reasons.append(f"Waited {int(wait_minutes)}m in queue")

    if prior_sessions_count_this_week <= 1:
        reasons.append("Low weekly charger usage bonus (FairShare)")

    if not reasons:
        reasons.append(f"Standard priority queue (Score: {total_priority})")

    allocation_reason = " | ".join(reasons)

    return {
        "priority_score": total_priority,
        "urgency_score": round(urgency_score, 1),
        "deadline_score": round(deadline_score, 1),
        "energy_score": round(energy_score, 1),
        "wait_time_score": round(wait_time_score, 1),
        "fairness_score": round(fairness_score, 1),
        "hours_to_departure": round(hours_to_departure, 2),
        "allocation_reason": allocation_reason,
    }
