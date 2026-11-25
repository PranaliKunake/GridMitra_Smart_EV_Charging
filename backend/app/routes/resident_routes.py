from datetime import datetime, timezone, timedelta
from flask import Blueprint, request, g
from backend.app.extensions import db
from backend.app.models.user import User
from backend.app.models.resident import Resident
from backend.app.models.ev import EV
from backend.app.models.charger import Charger
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.charging_schedule import ChargingSchedule
from backend.app.models.charging_session import ChargingSession
from backend.app.models.notification import Notification
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

resident_bp = Blueprint("resident", __name__)

@resident_bp.route("/dashboard", methods=["GET"])
@jwt_required
def get_dashboard():
    user = g.current_user
    resident = user.resident_profile
    if not resident:
        return success_response(data={
            "greeting": f"Welcome, {user.name}",
            "has_profile": False,
        })

    # EVs
    evs = [e.to_dict() for e in resident.evs]
    primary_ev = evs[0] if evs else None

    # Available chargers in society
    available_chargers_count = Charger.query.filter_by(society_id=resident.society_id, status="Available").count()
    total_chargers_count = Charger.query.filter_by(society_id=resident.society_id).count()

    # Active session if any
    active_session = ChargingSession.query.filter_by(resident_id=resident.id, status="Charging").first()

    # Next scheduled request or session
    next_schedule = ChargingSchedule.query.join(ChargingRequest).filter(
        ChargingRequest.resident_id == resident.id,
        ChargingSchedule.status == "Scheduled"
    ).order_by(ChargingSchedule.scheduled_start.asc()).first()

    # Pending or waiting requests
    pending_request = ChargingRequest.query.filter(
        ChargingRequest.resident_id == resident.id,
        ChargingRequest.status.in_(["Submitted", "Waiting", "Scheduled"])
    ).order_by(ChargingRequest.created_at.desc()).first()

    # Monthly energy and cost
    month_ago = datetime.now(timezone.utc) - timedelta(days=30)
    month_sessions = ChargingSession.query.filter(
        ChargingSession.resident_id == resident.id,
        ChargingSession.start_time >= month_ago
    ).all()
    month_energy = round(sum(s.energy_delivered for s in month_sessions), 1)
    month_cost = round(sum(s.cost for s in month_sessions), 2)

    # Recent completed sessions
    recent_sessions = ChargingSession.query.filter_by(resident_id=resident.id).order_by(ChargingSession.start_time.desc()).limit(5).all()

    # Unread notifications
    unread_notifs_count = Notification.query.filter_by(user_id=user.id, is_read=False).count()

    return success_response(data={
        "greeting": f"Hello, {user.name}",
        "resident": resident.to_dict(),
        "primary_ev": primary_ev,
        "evs": evs,
        "chargers_available": available_chargers_count,
        "chargers_total": total_chargers_count,
        "active_session": active_session.to_dict() if active_session else None,
        "next_schedule": next_schedule.to_dict() if next_schedule else None,
        "pending_request": pending_request.to_dict() if pending_request else None,
        "monthly_energy_kwh": month_energy,
        "monthly_cost_inr": month_cost,
        "solar_credit_balance": resident.solar_credit_balance,
        "recent_sessions": [s.to_dict() for s in recent_sessions],
        "unread_notifications_count": unread_notifs_count,
    })

@resident_bp.route("/profile", methods=["GET"])
@jwt_required
def get_profile():
    user = g.current_user
    res = user.to_dict()
    if user.resident_profile:
        res["resident"] = user.resident_profile.to_dict()
    return success_response(data=res)

@resident_bp.route("/profile", methods=["PUT"])
@jwt_required
def update_profile():
    user = g.current_user
    data = request.get_json(silent=True) or {}
    if "name" in data:
        user.name = data["name"].strip()
    if "phone_number" in data:
        user.phone_number = data["phone_number"].strip()
    if "flat_number" in data:
        user.flat_number = data["flat_number"].strip()
        if user.resident_profile:
            user.resident_profile.flat_number = data["flat_number"].strip()
    if "parking_slot" in data and user.resident_profile:
        user.resident_profile.parking_slot = data["parking_slot"].strip()

    db.session.commit()
    return success_response(data=user.to_dict(), message="Profile updated successfully")
