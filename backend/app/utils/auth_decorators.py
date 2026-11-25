from functools import wraps
from flask import request, g
import jwt
from backend.app.utils.response import error_response
from backend.app.utils.security import decode_token

def jwt_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header:
            return error_response("Missing Authorization Header", status_code=401)
        
        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return error_response("Invalid Authorization header format. Expected 'Bearer <token>'", status_code=401)
        
        token = parts[1]
        try:
            payload = decode_token(token)
            if payload.get("type") != "access":
                return error_response("Invalid token type. Access token expected", status_code=401)
            
            # Lazy import to avoid circular dependency
            from backend.app.models.user import User
            from backend.app.extensions import db
            user = db.session.get(User, int(payload["sub"]))
            if not user or not user.is_active:
                return error_response("User not found or account is deactivated", status_code=401)

            g.current_user = user
            g.current_user_id = user.id
            g.token_payload = payload
        except jwt.ExpiredSignatureError:
            return error_response("Token has expired", status_code=401)
        except (jwt.InvalidTokenError, Exception) as e:
            return error_response("Invalid authentication token", errors=[str(e)], status_code=401)
        
        return f(*args, **kwargs)
    return decorated_function

def roles_required(*allowed_roles):
    def decorator(f):
        @wraps(f)
        @jwt_required
        def decorated_function(*args, **kwargs):
            user = getattr(g, "current_user", None)
            if not user:
                return error_response("Authentication required", status_code=401)
            
            if user.role not in allowed_roles:
                return error_response(
                    f"Access forbidden: requires one of [{', '.join(allowed_roles)}]",
                    status_code=403
                )
            return f(*args, **kwargs)
        return decorated_function
    return decorator
