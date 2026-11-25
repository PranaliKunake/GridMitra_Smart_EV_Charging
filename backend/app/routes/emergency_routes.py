from datetime import datetime
from flask import Blueprint, request, g
from backend.app.services.emergency_service import EmergencyService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

emergency_bp = Blueprint("emergency", __name__)

@emergency_bp.route("/evaluate", methods=["POST"])
@jwt_required
def evaluate():
    data = request.get_json(silent=True) or {}
    society_id = data.get("society_id") or g.current_user.society_id
    departure_str = data.get("departure_time")
    current_battery = float(data.get("current_battery", 20.0))
    target_battery = float(data.get("target_battery", 80.0))
    battery_capacity = float(data.get("battery_capacity", 40.0))

    if not departure_str:
        return error_response("departure_time is required", status_code=422)

    try:
        departure_time = datetime.fromisoformat(departure_str)
    except Exception:
        return error_response("Invalid departure_time format", status_code=422)

    try:
        res = EmergencyService.evaluate_emergency_request(
            society_id=society_id,
            departure_time=departure_time,
            current_battery=current_battery,
            target_battery=target_battery,
            battery_capacity=battery_capacity,
        )
        return success_response(data=res, message="Emergency evaluation computed")
    except Exception as e:
        return error_response(str(e), status_code=400)

@emergency_bp.route("/request", methods=["POST"])
@jwt_required
def request_boost():
    user = g.current_user
    resident = user.resident_profile
    if not resident:
        return error_response("Resident profile required for EmergencyBoost", status_code=400)

    data = request.get_json(silent=True) or {}
    ev_id = data.get("ev_id")
    departure_str = data.get("departure_time")
    current_battery = float(data.get("current_battery", 20.0))
    target_battery = float(data.get("target_battery", 80.0))
    reason = data.get("reason", "Urgent departure")

    if not ev_id or not departure_str:
        return error_response("ev_id and departure_time are required", status_code=422)

    try:
        departure_time = datetime.fromisoformat(departure_str)
    except Exception:
        return error_response("Invalid departure_time format", status_code=422)

    try:
        result = EmergencyService.request_emergency_boost(
            resident_id=resident.id,
            ev_id=int(ev_id),
            departure_time=departure_time,
            current_battery=current_battery,
            target_battery=target_battery,
            reason=reason,
        )
        return success_response(data=result, message="EmergencyBoost activated successfully", status_code=201)
    except Exception as e:
        return error_response(str(e), status_code=400)

@emergency_bp.route("/requests", methods=["GET"])
@jwt_required
def get_emergency_requests():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    history = EmergencyService.get_emergency_history(society_id)
    return success_response(data=history)
