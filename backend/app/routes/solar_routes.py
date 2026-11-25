from flask import Blueprint, request, g
from backend.app.services.solar_service import SolarService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required, roles_required

solar_bp = Blueprint("solar", __name__)

@solar_bp.route("/current", methods=["GET"])
@jwt_required
def get_current_solar():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        metrics = SolarService.get_solar_status(society_id)
        return success_response(data=metrics, message="Solar status retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@solar_bp.route("/history", methods=["GET"])
@jwt_required
def get_solar_history():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    hours = request.args.get("hours", default=24, type=int)
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        hist = SolarService.get_solar_history(society_id, hours=hours)
        return success_response(data=hist, message="Solar history retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@solar_bp.route("/settings", methods=["PUT"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def update_solar_settings():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    data = request.get_json(silent=True) or {}
    solar_enabled = data.get("solar_enabled")
    solar_capacity = data.get("solar_capacity", 0.0)

    if solar_enabled is None:
        return error_response("solar_enabled boolean is required", status_code=422)

    try:
        res = SolarService.update_solar_settings(
            society_id=society_id,
            solar_enabled=bool(solar_enabled),
            solar_capacity=float(solar_capacity),
            user_id=g.current_user_id,
        )
        return success_response(data=res, message="Solar settings updated successfully")
    except Exception as e:
        return error_response(str(e), status_code=400)

@solar_bp.route("/credits", methods=["GET"])
@jwt_required
def get_credits():
    user = g.current_user
    if not user.resident_profile:
        return success_response(data={"balance": 0.0, "total_earned": 0.0, "transactions": []})
    try:
        credits_data = SolarService.get_resident_solar_credits(user.resident_profile.id)
        return success_response(data=credits_data, message="SolarCredit balance retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@solar_bp.route("/credits/history", methods=["GET"])
@jwt_required
def get_credits_history():
    user = g.current_user
    if not user.resident_profile:
        return success_response(data=[])
    try:
        credits_data = SolarService.get_resident_solar_credits(user.resident_profile.id)
        return success_response(data=credits_data["transactions"], message="SolarCredit transactions retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)
