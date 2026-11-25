from flask import Blueprint, request, g
from backend.app.services.prediction_service import PredictionService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

prediction_bp = Blueprint("predictions", __name__)

@prediction_bp.route("/demand", methods=["GET"])
@jwt_required
def get_demand_forecast():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        forecast = PredictionService.get_demand_forecast(society_id)
        return success_response(data=forecast, message="24-hour demand prediction retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@prediction_bp.route("/peak", methods=["GET"])
@jwt_required
def get_peak_analysis():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        peak = PredictionService.get_peak_analysis(society_id)
        return success_response(data=peak, message="Peak demand analysis retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@prediction_bp.route("/recommendations", methods=["GET"])
@jwt_required
def get_recommendations():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        forecast = PredictionService.get_demand_forecast(society_id)
        return success_response(data=forecast["recommendations"], message="Recommended charging periods retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)
