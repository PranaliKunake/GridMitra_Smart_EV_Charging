from flask import Blueprint, request, g, Response
from backend.app.services.analytics_service import AnalyticsService
from backend.app.models.charging_session import ChargingSession
from backend.app.models.charger import Charger
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

analytics_bp = Blueprint("analytics", __name__)

@analytics_bp.route("/overview", methods=["GET"])
@jwt_required
def get_overview():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        data = AnalyticsService.get_overview(society_id)
        return success_response(data=data, message="Overview analytics retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@analytics_bp.route("/energy", methods=["GET"])
@jwt_required
def get_energy():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    days = request.args.get("days", default=7, type=int)
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        data = AnalyticsService.get_energy_analytics(society_id, days=days)
        return success_response(data=data, message="Energy analytics retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@analytics_bp.route("/chargers", methods=["GET"])
@jwt_required
def get_chargers():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        data = AnalyticsService.get_charger_utilization(society_id)
        return success_response(data=data, message="Charger analytics retrieved")
    except Exception as e:
        return error_response(str(e), status_code=400)

@analytics_bp.route("/charging", methods=["GET"])
@jwt_required
def get_charging_stats():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    sessions = ChargingSession.query.join(Charger).filter(Charger.society_id == society_id).all()
    completed = [s for s in sessions if s.status == "Completed"]
    avg_energy = round(sum(s.energy_delivered for s in completed) / max(1, len(completed)), 1)
    avg_cost = round(sum(s.cost for s in completed) / max(1, len(completed)), 1)
    
    return success_response(data={
        "total_sessions": len(sessions),
        "completed_sessions": len(completed),
        "average_energy_kwh": avg_energy,
        "average_cost_inr": avg_cost,
    })

@analytics_bp.route("/export", methods=["GET"])
@jwt_required
def export_csv():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)
    try:
        csv_data = AnalyticsService.export_sessions_csv(society_id)
        return Response(
            csv_data,
            mimetype="text/csv",
            headers={"Content-Disposition": f"attachment;filename=gridmitra-sessions-society-{society_id}.csv"}
        )
    except Exception as e:
        return error_response(str(e), status_code=400)
