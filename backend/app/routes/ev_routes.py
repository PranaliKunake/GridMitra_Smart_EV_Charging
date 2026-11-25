from flask import Blueprint, request, g
from backend.app.extensions import db
from backend.app.models.ev import EV
from backend.app.models.resident import Resident
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

ev_bp = Blueprint("evs", __name__)

@ev_bp.route("", methods=["GET"])
@jwt_required
def get_evs():
    user = g.current_user
    if user.role in ("SOCIETY_ADMIN", "SIMULATION_OPERATOR") and user.society_id:
        # Admin can view all EVs in society
        evs = EV.query.join(Resident).filter(Resident.society_id == user.society_id).all()
    else:
        # Resident views their own EVs
        if not user.resident_profile:
            return success_response(data=[], message="No resident profile found")
        evs = EV.query.filter_by(resident_id=user.resident_profile.id).all()
    return success_response(data=[e.to_dict() for e in evs])

@ev_bp.route("", methods=["POST"])
@jwt_required
def create_ev():
    user = g.current_user
    resident = user.resident_profile
    if not resident:
        return error_response("User does not have an active resident profile", status_code=400)

    data = request.get_json(silent=True) or {}
    vehicle_name = data.get("vehicle_name", "").strip()
    vehicle_model = data.get("vehicle_model", "").strip()
    battery_capacity = float(data.get("battery_capacity", 0))

    if not vehicle_name or not vehicle_model or battery_capacity <= 0:
        return error_response("Vehicle name, model, and positive battery capacity are required", status_code=422)

    ev = EV(
        resident_id=resident.id,
        vehicle_name=vehicle_name,
        vehicle_model=vehicle_model,
        vehicle_type=data.get("vehicle_type", "4W"),
        registration_number=data.get("registration_number", "").strip() or None,
        battery_capacity=battery_capacity,
        current_battery_percentage=float(data.get("current_battery_percentage", 50.0)),
        max_charging_rate=float(data.get("max_charging_rate", 7.4)),
    )
    db.session.add(ev)
    db.session.commit()
    return success_response(data=ev.to_dict(), message="EV registered successfully", status_code=201)

@ev_bp.route("/<int:ev_id>", methods=["GET"])
@jwt_required
def get_ev(ev_id):
    ev = db.session.get(EV, ev_id)
    if not ev:
        return error_response("EV not found", status_code=404)
    return success_response(data=ev.to_dict())

@ev_bp.route("/<int:ev_id>", methods=["PUT"])
@jwt_required
def update_ev(ev_id):
    ev = db.session.get(EV, ev_id)
    if not ev:
        return error_response("EV not found", status_code=404)

    data = request.get_json(silent=True) or {}
    if "vehicle_name" in data:
        ev.vehicle_name = data["vehicle_name"].strip()
    if "vehicle_model" in data:
        ev.vehicle_model = data["vehicle_model"].strip()
    if "current_battery_percentage" in data:
        ev.current_battery_percentage = max(0.0, min(100.0, float(data["current_battery_percentage"])))
    if "battery_capacity" in data and float(data["battery_capacity"]) > 0:
        ev.battery_capacity = float(data["battery_capacity"])
    if "registration_number" in data:
        ev.registration_number = data["registration_number"].strip()
    if "max_charging_rate" in data and float(data["max_charging_rate"]) > 0:
        ev.max_charging_rate = float(data["max_charging_rate"])

    db.session.commit()
    return success_response(data=ev.to_dict(), message="EV updated successfully")

@ev_bp.route("/<int:ev_id>", methods=["DELETE"])
@jwt_required
def delete_ev(ev_id):
    ev = db.session.get(EV, ev_id)
    if not ev:
        return error_response("EV not found", status_code=404)
    db.session.delete(ev)
    db.session.commit()
    return success_response(data={}, message="EV deleted successfully")
