from flask import Blueprint, request, g
from pydantic import ValidationError
from backend.app.extensions import db
from backend.app.models.user import User
from backend.app.models.resident import Resident
from backend.app.models.society import Society
from backend.app.models.audit_log import AuditLog
from backend.app.schemas.auth_schemas import RegisterSchema, LoginSchema, RefreshTokenSchema
from backend.app.utils.response import success_response, error_response
from backend.app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from backend.app.utils.auth_decorators import jwt_required

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    json_data = request.get_json(silent=True) or {}
    try:
        data = RegisterSchema(**json_data)
    except ValidationError as e:
        errs = [f"{err['loc'][0]}: {err['msg']}" for err in e.errors()]
        return error_response("Validation error", errors=errs, status_code=422)

    # Check duplicate email
    if User.query.filter_by(email=data.email.lower()).first():
        return error_response("An account with this email already exists", status_code=409)

    # Validate society if provided
    society = None
    if data.society_id:
        society = db.session.get(Society, data.society_id)
        if not society:
            return error_response(f"Society with ID {data.society_id} does not exist", status_code=404)
    else:
        # Default to first society if available
        society = Society.query.first()

    society_id = society.id if society else None

    # Create user
    new_user = User(
        name=data.name.strip(),
        email=data.email.lower().strip(),
        password_hash=hash_password(data.password),
        role=data.role,
        society_id=society_id,
        flat_number=data.flat_number,
        phone_number=data.phone_number,
        is_active=True,
    )
    db.session.add(new_user)
    db.session.flush()

    # If role is RESIDENT, create a linked Resident profile
    if data.role == "RESIDENT" and society_id:
        resident = Resident(
            user_id=new_user.id,
            society_id=society_id,
            flat_number=data.flat_number or "TBD",
            parking_slot=f"P-{new_user.id:02d}",
            solar_credit_balance=0.0,
        )
        db.session.add(resident)

    # Create audit log
    if society_id:
        log = AuditLog(
            user_id=new_user.id,
            society_id=society_id,
            action="USER_REGISTERED",
            description=f"User {new_user.name} registered with role {new_user.role}",
            ip_address=request.remote_addr,
        )
        db.session.add(log)

    db.session.commit()

    access_token = create_access_token(new_user.id, new_user.role, new_user.society_id)
    refresh_token = create_refresh_token(new_user.id)

    return success_response(
        data={
            "user": new_user.to_dict(),
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "Bearer",
        },
        message="User registered successfully",
        status_code=201,
    )

@auth_bp.route("/login", methods=["POST"])
def login():
    json_data = request.get_json(silent=True) or {}
    try:
        data = LoginSchema(**json_data)
    except ValidationError as e:
        errs = [f"{err['loc'][0]}: {err['msg']}" for err in e.errors()]
        return error_response("Validation error", errors=errs, status_code=422)

    user = User.query.filter_by(email=data.email.lower().strip()).first()
    if not user or not verify_password(data.password, user.password_hash):
        return error_response("Invalid email or password", status_code=401)

    if not user.is_active:
        return error_response("Account has been deactivated. Please contact your society admin.", status_code=403)

    access_token = create_access_token(user.id, user.role, user.society_id)
    refresh_token = create_refresh_token(user.id)

    # Audit log
    if user.society_id:
        log = AuditLog(
            user_id=user.id,
            society_id=user.society_id,
            action="USER_LOGIN",
            description=f"User {user.name} logged in",
            ip_address=request.remote_addr,
        )
        db.session.add(log)
        db.session.commit()

    return success_response(
        data={
            "user": user.to_dict(),
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "Bearer",
        },
        message="Login successful",
    )

@auth_bp.route("/refresh", methods=["POST"])
def refresh():
    json_data = request.get_json(silent=True) or {}
    try:
        data = RefreshTokenSchema(**json_data)
    except ValidationError as e:
        errs = [f"{err['loc'][0]}: {err['msg']}" for err in e.errors()]
        return error_response("Validation error", errors=errs, status_code=422)

    try:
        payload = decode_token(data.refresh_token)
        if payload.get("type") != "refresh":
            return error_response("Invalid token type. Refresh token required.", status_code=401)
        
        user_id = int(payload["sub"])
        user = db.session.get(User, user_id)
        if not user or not user.is_active:
            return error_response("User not found or inactive", status_code=401)

        new_access_token = create_access_token(user.id, user.role, user.society_id)
        return success_response(
            data={
                "access_token": new_access_token,
                "token_type": "Bearer",
            },
            message="Token refreshed successfully",
        )
    except Exception as e:
        return error_response("Invalid or expired refresh token", errors=[str(e)], status_code=401)

@auth_bp.route("/me", methods=["GET"])
@jwt_required
def get_current_user():
    user: User = g.current_user
    data = user.to_dict()
    if user.resident_profile:
        data["resident_profile"] = user.resident_profile.to_dict()
    return success_response(data=data, message="Current user profile retrieved")

@auth_bp.route("/logout", methods=["POST"])
@jwt_required
def logout():
    # Stateless JWT logout acknowledged
    return success_response(data={}, message="Logged out successfully")
