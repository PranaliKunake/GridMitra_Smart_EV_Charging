from flask import Blueprint, request, g
from backend.app.extensions import db
from backend.app.models.charger import Charger
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required, roles_required

charger_bp = Blueprint("chargers", __name__)

@charger_bp.route("", methods=["GET"])
@jwt_required
def get_chargers():
    society_id = request.args.get("society_id", type=int) or (g.current_user.society_id if g.current_user else None)
    if not society_id:
        chargers = Charger.query.all()
    else:
        chargers = Charger.query.filter_by(society_id=society_id).all()

    # Optional status filter
    status = request.args.get("status")
    if status:
        chargers = [c for c in chargers if c.status.lower() == status.lower()]

    return success_response(data=[c.to_dict() for c in chargers])

@charger_bp.route("/<int:charger_id>", methods=["GET"])
@jwt_required
def get_charger(charger_id):
    charger = db.session.get(Charger, charger_id)
    if not charger:
        return error_response("Charger not found", status_code=404)
    return success_response(data=charger.to_dict())

@charger_bp.route("", methods=["POST"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def create_charger():
    data = request.get_json(silent=True) or {}
    society_id = data.get("society_id") or g.current_user.society_id
    charger_name = data.get("charger_name", "").strip()
    location = data.get("location", "").strip()
    power_rating = float(data.get("power_rating", 7.4))

    if not charger_name or not location or power_rating <= 0:
        return error_response("Charger name, location, and positive power rating are required", status_code=422)

    charger = Charger(
        society_id=society_id,
        charger_name=charger_name,
        location=location,
        charger_type=data.get("charger_type", "Type 2 AC"),
        power_rating=power_rating,
        status=data.get("status", "Available"),
        connectivity_status=data.get("connectivity_status", "Online"),
    )
    db.session.add(charger)
    db.session.commit()
    return success_response(data=charger.to_dict(), message="Charger created successfully", status_code=201)

@charger_bp.route("/<int:charger_id>", methods=["PUT"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def update_charger(charger_id):
    charger = db.session.get(Charger, charger_id)
    if not charger:
        return error_response("Charger not found", status_code=404)

    data = request.get_json(silent=True) or {}
    if "charger_name" in data:
        charger.charger_name = data["charger_name"].strip()
    if "location" in data:
        charger.location = data["location"].strip()
    if "power_rating" in data and float(data["power_rating"]) > 0:
        charger.power_rating = float(data["power_rating"])
    if "status" in data:
        charger.status = data["status"]
    if "connectivity_status" in data:
        charger.connectivity_status = data["connectivity_status"]

    db.session.commit()
    return success_response(data=charger.to_dict(), message="Charger updated successfully")

@charger_bp.route("/<int:charger_id>", methods=["DELETE"])
@roles_required("SOCIETY_ADMIN", "SIMULATION_OPERATOR")
def delete_charger(charger_id):
    charger = db.session.get(Charger, charger_id)
    if not charger:
        return error_response("Charger not found", status_code=404)
    db.session.delete(charger)
    db.session.commit()
    return success_response(data={}, message="Charger removed successfully")
