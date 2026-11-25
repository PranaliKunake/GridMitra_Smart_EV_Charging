import datetime
from typing import Dict, Any, Optional
import jwt
from flask import current_app
from werkzeug.security import generate_password_hash, check_password_hash

def hash_password(password: str) -> str:
    """Generate secure hash using Werkzeug (pbkdf2:sha256 or scrypt)."""
    return generate_password_hash(password)

def verify_password(password: str, password_hash: str) -> bool:
    """Verify raw password against stored hash."""
    return check_password_hash(password_hash, password)

def create_access_token(user_id: int, role: str, society_id: Optional[int] = None) -> str:
    secret = current_app.config["JWT_SECRET_KEY"]
    expiry = datetime.datetime.now(datetime.timezone.utc) + current_app.config["JWT_ACCESS_TOKEN_EXPIRES"]
    payload = {
        "sub": str(user_id),
        "role": role,
        "society_id": society_id,
        "type": "access",
        "exp": expiry,
        "iat": datetime.datetime.now(datetime.timezone.utc),
    }
    return jwt.encode(payload, secret, algorithm="HS256")

def create_refresh_token(user_id: int) -> str:
    secret = current_app.config["JWT_SECRET_KEY"]
    expiry = datetime.datetime.now(datetime.timezone.utc) + current_app.config["JWT_REFRESH_TOKEN_EXPIRES"]
    payload = {
        "sub": str(user_id),
        "type": "refresh",
        "exp": expiry,
        "iat": datetime.datetime.now(datetime.timezone.utc),
    }
    return jwt.encode(payload, secret, algorithm="HS256")

def decode_token(token: str) -> Dict[str, Any]:
    secret = current_app.config["JWT_SECRET_KEY"]
    return jwt.decode(token, secret, algorithms=["HS256"])
