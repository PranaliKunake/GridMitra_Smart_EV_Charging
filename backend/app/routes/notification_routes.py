from flask import Blueprint, request, g
from backend.app.services.notification_service import NotificationService
from backend.app.utils.response import success_response, error_response
from backend.app.utils.auth_decorators import jwt_required

notification_bp = Blueprint("notifications", __name__)

@notification_bp.route("", methods=["GET"])
@jwt_required
def get_notifications():
    notifs = NotificationService.get_user_notifications(g.current_user_id)
    return success_response(data=notifs, message="Notifications retrieved")

@notification_bp.route("/<int:notification_id>/read", methods=["PUT"])
@jwt_required
def mark_read(notification_id):
    try:
        notif = NotificationService.mark_read(notification_id, g.current_user_id)
        return success_response(data=notif, message="Notification marked as read")
    except Exception as e:
        return error_response(str(e), status_code=404)

@notification_bp.route("/read-all", methods=["PUT"])
@jwt_required
def mark_all_read():
    count = NotificationService.mark_all_read(g.current_user_id)
    return success_response(data={"updated_count": count}, message=f"Marked {count} notifications as read")

@notification_bp.route("/<int:notification_id>", methods=["DELETE"])
@jwt_required
def delete_notification(notification_id):
    try:
        NotificationService.delete_notification(notification_id, g.current_user_id)
        return success_response(data={}, message="Notification deleted")
    except Exception as e:
        return error_response(str(e), status_code=404)
