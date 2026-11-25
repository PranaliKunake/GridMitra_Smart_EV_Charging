from flask import Blueprint, request, g
from backend.app.services.fairshare_service import FairShareService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

fairshare_bp = Blueprint("fairshare", __name__)

@fairshare_bp.route("/queue", methods=["GET"])
@jwt_required
def get_queue():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    queue = FairShareService.get_fairshare_queue(society_id)
    return success_response(data=queue, message="Live FairShare queue retrieved")

@fairshare_bp.route("/schedule", methods=["GET"])
@jwt_required
def get_schedule():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    schedule = FairShareService.get_fairshare_schedule(society_id)
    return success_response(data=schedule, message="FairShare schedule retrieved")

@fairshare_bp.route("/recalculate", methods=["POST"])
@jwt_required
def recalculate():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    result = FairShareService.recalculate_schedule(society_id, user_id=g.current_user_id)
    return success_response(data=result, message="Schedule recalculated successfully")

@fairshare_bp.route("/explanation/<int:request_id>", methods=["GET"])
@jwt_required
def get_explanation(request_id):
    try:
        expl = FairShareService.get_request_explanation(request_id)
        return success_response(data=expl, message="FairShare scoring explanation retrieved")
    except Exception as e:
        return error_response(str(e), status_code=404)
