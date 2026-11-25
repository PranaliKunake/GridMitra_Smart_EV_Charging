from flask import Blueprint, request, g
from backend.app.services.simulation_service import SimulationService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import roles_required

simulation_bp = Blueprint("simulation", __name__)

@simulation_bp.route("/status", methods=["GET"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def get_status():
    society_id = request.args.get("society_id", type=int) or (g.current_user.society_id if g.current_user else None)
    status = SimulationService.get_status(society_id)
    return success_response(data=status, message="Simulation status retrieved")

@simulation_bp.route("/start", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def start_simulation():
    data = request.get_json(silent=True) or {}
    speed = float(data.get("speed", 1.0))
    res = SimulationService.start_simulation(speed=speed)
    return success_response(data=res, message=f"Simulation started at {speed}x speed")

@simulation_bp.route("/pause", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def pause_simulation():
    res = SimulationService.pause_simulation()
    return success_response(data=res, message="Simulation paused")

@simulation_bp.route("/reset", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def reset_simulation():
    res = SimulationService.reset_simulation()
    return success_response(data=res, message="Simulation data reset to clean baseline")

@simulation_bp.route("/profile", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def switch_profile():
    data = request.get_json(silent=True) or {}
    profile_id = data.get("profile_id")
    if not profile_id:
        return error_response("profile_id is required ('SMALL_SOCIETY' or 'LARGE_SOCIETY')", status_code=422)
    try:
        res = SimulationService.switch_profile(profile_id)
        return success_response(data=res, message=f"Switched simulation profile to {profile_id}")
    except Exception as e:
        return error_response(str(e), status_code=400)

@simulation_bp.route("/scenario", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def apply_scenario():
    data = request.get_json(silent=True) or {}
    scenario_id = data.get("scenario_id")
    society_id = data.get("society_id") or g.current_user.society_id
    if not scenario_id:
        return error_response("scenario_id is required", status_code=422)
    try:
        res = SimulationService.apply_scenario(scenario_id, society_id=society_id)
        return success_response(data=res, message=f"Applied scenario: {scenario_id}")
    except Exception as e:
        return error_response(str(e), status_code=400)

@simulation_bp.route("/generate-demand", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def generate_demand():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    res = SimulationService.apply_scenario("SCENARIO_2_HIGH_DEMAND", society_id=society_id)
    return success_response(data=res, message="Generated high demand surge in simulation")

@simulation_bp.route("/trigger-emergency", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def trigger_emergency():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    res = SimulationService.apply_scenario("SCENARIO_3_EMERGENCY_BOOST", society_id=society_id)
    return success_response(data=res, message="Triggered simulated EmergencyBoost request")

@simulation_bp.route("/charger-failure", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def charger_failure():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    res = SimulationService.apply_scenario("SCENARIO_6_CHARGER_FAILURE", society_id=society_id)
    return success_response(data=res, message="Simulated charger hardware outage")

@simulation_bp.route("/solar", methods=["POST"])
@roles_required("SIMULATION_OPERATOR", "SOCIETY_ADMIN")
def simulate_solar():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    res = SimulationService.apply_scenario("SCENARIO_4_SOLAR_AVAILABLE", society_id=society_id)
    return success_response(data=res, message="Simulated solar generation surge")
