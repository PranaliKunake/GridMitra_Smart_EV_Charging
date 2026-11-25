from flask import Blueprint, request, g
from backend.app.extensions import db
from backend.app.models.society import Society
from backend.app.models.resident import Resident
from backend.app.models.charger import Charger
from backend.app.models.ev import EV
from backend.app.models.charging_session import ChargingSession
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.notification import Notification
from backend.app.models.audit_log import AuditLog
from backend.app.models.society_setting import SocietySetting
from backend.app.services.capacity_service import CapacityService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import roles_required

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/dashboard", methods=["GET"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def get_admin_dashboard():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    if not society_id:
        return error_response("Society ID required", status_code=400)

    society = db.session.get(Society, society_id)
    if not society:
        return error_response("Society not found", status_code=404)

    total_residents = Resident.query.filter_by(society_id=society_id).count()
    total_evs = EV.query.join(Resident).filter(Resident.society_id == society_id).count()
    chargers = Charger.query.filter_by(society_id=society_id).all()
    total_chargers = len(chargers)
    available_chargers = sum(1 for c in chargers if c.status == "Available")
    active_sessions = sum(1 for c in chargers if c.status == "Charging")
    waiting_requests = ChargingRequest.query.join(Resident).filter(
        Resident.society_id == society_id,
        ChargingRequest.status.in_(["Submitted", "Waiting"])
    ).count()

    cap_metrics = CapacityService.get_current_capacity(society_id)

    # Recent activity logs
    logs = AuditLog.query.filter_by(society_id=society_id).order_by(AuditLog.timestamp.desc()).limit(8).all()

    return success_response(data={
        "society": society.to_dict(),
        "total_residents": total_residents,
        "total_evs": total_evs,
        "total_chargers": total_chargers,
        "available_chargers": available_chargers,
        "active_sessions": active_sessions,
        "waiting_requests": waiting_requests,
        "capacity": cap_metrics,
        "recent_logs": [l.to_dict() for l in logs],
    })

@admin_bp.route("/residents", methods=["GET"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def get_residents():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    residents = Resident.query.filter_by(society_id=society_id).all()
    return success_response(data=[r.to_dict() for r in residents])

@admin_bp.route("/announcements", methods=["GET"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR", "RESIDENT")
def get_announcements():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    notifs = Notification.query.filter_by(category="Announcement").order_by(Notification.created_at.desc()).limit(20).all()
    return success_response(data=[n.to_dict() for n in notifs])

@admin_bp.route("/announcements", methods=["POST"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def create_announcement():
    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()
    message = data.get("message", "").strip()
    society_id = data.get("society_id") or g.current_user.society_id

    if not title or not message:
        return error_response("Title and message are required", status_code=422)

    residents = Resident.query.filter_by(society_id=society_id).all()
    count = 0
    for r in residents:
        n = Notification(
            user_id=r.user_id,
            title=title,
            message=message,
            category="Announcement",
        )
        db.session.add(n)
        count += 1
    
    # Also log in audit logs
    log = AuditLog(
        user_id=g.current_user_id,
        society_id=society_id,
        action="ANNOUNCEMENT_PUBLISHED",
        description=f"Announcement '{title}' broadcast to {count} residents.",
    )
    db.session.add(log)
    db.session.commit()
    return success_response(data={"broadcast_count": count}, message="Announcement broadcast to society", status_code=201)

@admin_bp.route("/activity-logs", methods=["GET"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def get_activity_logs():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    limit = request.args.get("limit", default=50, type=int)
    logs = AuditLog.query.filter_by(society_id=society_id).order_by(AuditLog.timestamp.desc()).limit(limit).all()
    return success_response(data=[l.to_dict() for l in logs])

@admin_bp.route("/settings", methods=["GET"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def get_settings():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    settings = SocietySetting.query.filter_by(society_id=society_id).all()
    return success_response(data=[s.to_dict() for s in settings])

@admin_bp.route("/settings", methods=["PUT"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def update_setting():
    society_id = request.args.get("society_id", type=int) or g.current_user.society_id
    data = request.get_json(silent=True) or {}
    key = data.get("key")
    value = str(data.get("value", ""))
    category = data.get("category", "GENERAL")

    if not key:
        return error_response("key is required", status_code=422)

    sett = SocietySetting.query.filter_by(society_id=society_id, key=key).first()
    if not sett:
        sett = SocietySetting(society_id=society_id, key=key, value=value, category=category)
        db.session.add(sett)
    else:
        sett.value = value
        sett.category = category

    db.session.commit()
    return success_response(data=sett.to_dict(), message=f"Setting '{key}' updated")
