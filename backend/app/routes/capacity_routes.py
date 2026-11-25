from flask import Blueprint, request, g
from backend.app.services.capacity_service import CapacityService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required, roles_required

capacity_bp = Blueprint("capacity", __name__)

@capacity_bp.route("/current", methods=["GET"])
@jwt_required
def get_current_capacity():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        metrics = CapacityService.get_current_capacity(society_id)
        return success_response(data=metrics, message="Capacity metrics retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@capacity_bp.route("/history", methods=["GET"])
@jwt_required
def get_capacity_history():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    hours = request.args.get("hours", default=24, type=int)
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        hist = CapacityService.get_capacity_history(society_id, hours=hours)
        return success_response(data=hist, message="Capacity history retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@capacity_bp.route("/settings", methods=["PUT"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def update_capacity_settings():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    data = request.get_json(silent=True) or {}
    configured_capacity = data.get("configured_capacity")
    safety_reserve = data.get("safety_reserve")

    if configured_capacity is None or safety_reserve is None:
        return error_response("configured_capacity and safety_reserve are required", status_code=422)

    try:
        updated = CapacityService.update_capacity_settings(
            society_id=society_id,
            configured_capacity=float(configured_capacity),
            safety_reserve=float(safety_reserve),
            user_id=g.current_user_id,
        )
        return success_response(data=updated, message="Capacity settings updated successfully")
    except Exception as e:
        return error_response(str(e), status_code=400)
