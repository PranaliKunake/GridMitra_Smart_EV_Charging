from typing import Dict, Any, List

def calculate_capacity_metrics(
    sanctioned_load: float,
    configured_capacity: float,
    current_building_load: float,
    safety_reserve: float,
    active_ev_load: float,
    solar_contribution: float = 0.0,
) -> Dict[str, Any]:
    """
    Deterministically compute electrical capacity metrics, remaining EV capacity,
    and threshold status based on real-world engineering constraints.
    """
    # Total available electrical room before EV allocation
    total_effective_capacity = configured_capacity + max(0.0, solar_contribution)
    
    # Available EV capacity respecting safety reserve
    gross_available = total_effective_capacity - current_building_load - safety_reserve
    remaining_ev_capacity = max(0.0, round(gross_available - active_ev_load, 2))
    
    # Total active load on the society infrastructure
    current_total_load = round(current_building_load + active_ev_load, 2)
    
    # Capacity utilization relative to configured capacity
    utilization_pct = 0.0
    if configured_capacity > 0:
        utilization_pct = round((current_total_load / configured_capacity) * 100, 1)

    # Determine status
    # Critical: within safety reserve or >= 90% utilization or remaining EV capacity <= 2 kW
    if current_total_load >= (configured_capacity - safety_reserve) or utilization_pct >= 90.0 or remaining_ev_capacity <= 2.0:
        status = "Capacity Limit Approaching"
        status_severity = "danger"
        status_message = "Building electrical load is approaching the safety threshold. EV charging capacity is restricted to protect transformer safety."
    elif utilization_pct >= 75.0 or remaining_ev_capacity <= 8.0:
        status = "High Load"
        status_severity = "warning"
        status_message = "High electrical demand detected. FairShare AI is actively rationing charger speeds."
    elif utilization_pct >= 50.0:
        status = "Moderate Load"
        status_severity = "info"
        status_message = "Moderate electrical load. Standard EV charging operating normally."
    else:
        status = "Normal"
        status_severity = "success"
        status_message = "Optimal electrical capacity available across all bays."

    return {
        "sanctioned_load": round(sanctioned_load, 2),
        "configured_capacity": round(configured_capacity, 2),
        "current_building_load": round(current_building_load, 2),
        "safety_reserve": round(safety_reserve, 2),
        "active_ev_load": round(active_ev_load, 2),
        "solar_contribution": round(solar_contribution, 2),
        "remaining_ev_capacity": remaining_ev_capacity,
        "current_total_load": current_total_load,
        "capacity_utilization_pct": min(100.0, utilization_pct),
        "status": status,
        "status_severity": status_severity,
        "status_message": status_message,
        "can_allocate_kw": remaining_ev_capacity > 3.0,
    }
