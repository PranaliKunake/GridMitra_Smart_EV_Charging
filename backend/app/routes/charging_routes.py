from datetime import datetime, timezone
from flask import Blueprint, request, g
from backend.app.extensions import db
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.charging_session import ChargingSession
from backend.app.models.resident import Resident
from backend.app.services.charging_service import ChargingService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

charging_bp = Blueprint("charging", __name__)
sessions_bp = Blueprint("sessions", __name__)

# ----------------- Charging Requests -----------------
@charging_bp.route("/requests", methods=["GET"])
@jwt_required
def get_requests():
    user = g.current_user
    society_id = user.society_id
    if user.role in ("SOCIETY_ADMIN", "SIMULATION_OPERATOR"):
        requests = ChargingRequest.query.join(Resident).filter(Resident.society_id == society_id).order_by(ChargingRequest.created_at.desc()).all()
    else:
        if not user.resident_profile:
            return success_response(data=[])
        requests = ChargingRequest.query.filter_by(resident_id=user.resident_profile.id).order_by(ChargingRequest.created_at.desc()).all()
    return success_response(data=[r.to_dict() for r in requests])

@charging_bp.route("/requests", methods=["POST"])
@jwt_required
def create_request():
    user = g.current_user
    resident = user.resident_profile
    if not resident:
        return error_response("Resident profile required to request charging", status_code=400)

    data = request.get_json(silent=True) or {}
    ev_id = data.get("ev_id")
    current_battery = float(data.get("current_battery", 40.0))
    target_battery = float(data.get("target_battery", 80.0))
    departure_str = data.get("departure_time")

    if not ev_id or not departure_str:
        return error_response("EV selection and departure time are required", status_code=422)

    try:
        departure_time = datetime.fromisoformat(departure_str)
    except Exception:
        return error_response("Invalid departure time format (ISO expected)", status_code=422)

    try:
        req_dict = ChargingService.create_request(
            resident_id=resident.id,
            ev_id=int(ev_id),
            current_battery=current_battery,
            target_battery=target_battery,
            departure_time=departure_time,
            urgency=data.get("urgency", "Normal"),
            charging_preference=data.get("charging_preference", "Balanced"),
            notes=data.get("notes"),
            assigned_charger_id=data.get("assigned_charger_id"),
        )
        return success_response(data=req_dict, message="Charging request submitted successfully", status_code=201)
    except Exception as e:
        return error_response(str(e), status_code=400)

@charging_bp.route("/requests/<int:request_id>", methods=["GET"])
@jwt_required
def get_request(request_id):
    req = db.session.get(ChargingRequest, request_id)
    if not req:
        return error_response("Request not found", status_code=404)
    return success_response(data=req.to_dict())

@charging_bp.route("/requests/<int:request_id>/cancel", methods=["POST"])
@jwt_required
def cancel_request(request_id):
    try:
        res = ChargingService.cancel_request(request_id, user_id=g.current_user_id)
        return success_response(data=res, message="Request cancelled successfully")
    except Exception as e:
        return error_response(str(e), status_code=400)

# ----------------- Charging Sessions -----------------
@sessions_bp.route("", methods=["GET"])
@jwt_required
def get_sessions():
    user = g.current_user
    society_id = user.society_id
    if user.role in ("SOCIETY_ADMIN", "SIMULATION_OPERATOR"):
        sessions = ChargingSession.query.join(Resident).filter(Resident.society_id == society_id).order_by(ChargingSession.start_time.desc()).all()
    else:
        if not user.resident_profile:
            return success_response(data=[])
        sessions = ChargingSession.query.filter_by(resident_id=user.resident_profile.id).order_by(ChargingSession.start_time.desc()).all()
    return success_response(data=[s.to_dict() for s in sessions])

@sessions_bp.route("/<int:session_id>", methods=["GET"])
@jwt_required
def get_session(session_id):
    session = db.session.get(ChargingSession, session_id)
    if not session:
        return error_response("Session not found", status_code=404)
    return success_response(data=session.to_dict())

@sessions_bp.route("/start", methods=["POST"])
@jwt_required
def start_session():
    data = request.get_json(silent=True) or {}
    request_id = data.get("request_id")
    charger_id = data.get("charger_id")
    if not request_id:
        return error_response("request_id is required to start session", status_code=422)
    try:
        session = ChargingService.start_session(
            int(request_id),
            charger_id=int(charger_id) if charger_id else None,
            user_id=g.current_user_id
        )
        return success_response(data=session, message="Charging session started successfully", status_code=201)
    except Exception as e:
        return error_response(str(e), status_code=400)

@sessions_bp.route("/<int:session_id>/pause", methods=["POST"])
@jwt_required
def pause_session(session_id):
    try:
        session = ChargingService.pause_session(session_id)
        return success_response(data=session, message="Charging session paused")
    except Exception as e:
        return error_response(str(e), status_code=400)

@sessions_bp.route("/<int:session_id>/resume", methods=["POST"])
@jwt_required
def resume_session(session_id):
    try:
        session = ChargingService.resume_session(session_id)
        return success_response(data=session, message="Charging session resumed")
    except Exception as e:
        return error_response(str(e), status_code=400)

@sessions_bp.route("/<int:session_id>/stop", methods=["POST"])
@jwt_required
def stop_session(session_id):
    try:
        session = ChargingService.stop_session(session_id, user_id=g.current_user_id)
        return success_response(data=session, message="Charging session completed")
    except Exception as e:
        return error_response(str(e), status_code=400)
