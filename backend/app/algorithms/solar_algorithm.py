from typing import Dict, Any

def compute_solar_metrics(
    solar_enabled: bool,
    solar_capacity: float,
    current_generation: float,
    building_load: float,
    active_ev_charging_load: float,
    solar_credits_per_kwh: float = 2.0,
    credit_multiplier: float = 1.0,
) -> Dict[str, Any]:
    """
    SolarCredit calculation engine.
    Respects real-world constraints:
    If solar_enabled is False, cleanly returns disabled status without broken UI or fabricated values.
    """
    if not solar_enabled:
        return {
            "solar_enabled": False,
            "status": "Disabled",
            "message": "Society operates in pure Grid-First mode with no rooftop solar installation. Retrofit-ready for future solar integration.",
            "solar_capacity": 0.0,
            "current_generation": 0.0,
            "available_surplus": 0.0,
            "ev_solar_utilization": 0.0,
            "solar_credits_rate": 0.0,
            "estimated_co2_saved_kg": 0.0,
        }

    # If solar is enabled:
    # Building self-consumes a portion of rooftop solar before surplus feeds EV chargers
    # Realistic solar surplus calculation:
    building_self_consumption = min(building_load * 0.25, current_generation)
    available_surplus = max(0.0, round(current_generation - building_self_consumption, 2))
    
    # EV utilization of solar energy
    solar_to_ev = min(available_surplus, active_ev_charging_load)
    
    # Grid offset factor in India: ~0.82 kg CO2 per kWh (Central Electricity Authority Baseline)
    # CO2 saved = solar kWh used * 0.82
    co2_saved_kg = round(solar_to_ev * 0.82, 2)

    return {
        "solar_enabled": True,
        "status": "Active" if current_generation > 0.0 else "Standby (No sunlight)",
        "message": "Rooftop solar telemetry active and coordinated with EV charging sessions.",
        "solar_capacity": round(solar_capacity, 2),
        "current_generation": round(current_generation, 2),
        "available_surplus": available_surplus,
        "ev_solar_utilization": round(solar_to_ev, 2),
        "solar_credits_rate": solar_credits_per_kwh * credit_multiplier,
        "credit_multiplier": credit_multiplier,
        "estimated_co2_saved_kg": co2_saved_kg,
    }

def calculate_credits_earned(
    solar_assisted_kwh: float,
    solar_credits_per_kwh: float = 2.0,
    multiplier: float = 1.0,
) -> float:
    """Deterministic formula for credits earned during a charging session."""
    if solar_assisted_kwh <= 0:
        return 0.0
    return round(solar_assisted_kwh * solar_credits_per_kwh * multiplier, 2)
