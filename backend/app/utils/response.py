from typing import Any, Optional
from flask import jsonify, Response

def api_response(
    success: bool = True,
    message: str = "",
    data: Optional[Any] = None,
    errors: Optional[Any] = None,
    status_code: int = 200,
) -> Response:
    payload = {
        "success": success,
        "message": message,
        "data": data if data is not None else {},
        "errors": errors if errors is not None else [],
    }
    return jsonify(payload), status_code

def success_response(data: Any = None, message: str = "Success", status_code: int = 200) -> Response:
    return api_response(success=True, message=message, data=data, status_code=status_code)

def error_response(message: str = "Error", errors: Any = None, status_code: int = 400) -> Response:
    return api_response(success=False, message=message, errors=errors if errors else [message], status_code=status_code)
