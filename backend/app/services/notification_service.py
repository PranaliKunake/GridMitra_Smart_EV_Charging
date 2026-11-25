from datetime import datetime, timezone
from typing import Dict, Any, List
from backend.app.extensions import db
from backend.app.models.notification import Notification

class NotificationService:
    @staticmethod
    def get_user_notifications(user_id: int) -> List[Dict[str, Any]]:
        notifs = Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()
        return [n.to_dict() for n in notifs]

    @staticmethod
    def mark_read(notification_id: int, user_id: int) -> Dict[str, Any]:
        notif = db.session.get(Notification, notification_id)
        if not notif or notif.user_id != user_id:
            raise ValueError("Notification not found")
        notif.is_read = True
        db.session.commit()
        return notif.to_dict()

    @staticmethod
    def mark_all_read(user_id: int) -> int:
        count = Notification.query.filter_by(user_id=user_id, is_read=False).update({"is_read": True})
        db.session.commit()
        return count

    @staticmethod
    def delete_notification(notification_id: int, user_id: int) -> bool:
        notif = db.session.get(Notification, notification_id)
        if not notif or notif.user_id != user_id:
            raise ValueError("Notification not found")
        db.session.delete(notif)
        db.session.commit()
        return True
