from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class ChargingSchedule(db.Model):
    __tablename__ = "charging_schedules"

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    request_id = db.Column(db.Integer, db.ForeignKey("charging_requests.id", ondelete="CASCADE"), nullable=False, index=True)
    charger_id = db.Column(db.Integer, db.ForeignKey("chargers.id", ondelete="CASCADE"), nullable=False, index=True)
    scheduled_start = db.Column(db.DateTime, nullable=False, index=True)
    scheduled_end = db.Column(db.DateTime, nullable=False, index=True)
    allocated_power = db.Column(db.Float, nullable=False, default=7.4)  # kW
    priority_score = db.Column(db.Float, default=0.0, nullable=False)
    status = db.Column(db.String(50), default="Scheduled", nullable=False)  # "Scheduled", "Active", "Completed", "Preempted", "Cancelled"
    allocation_reason = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    request = db.relationship("ChargingRequest", back_populates="schedule")
    charger = db.relationship("Charger", back_populates="schedules")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "request_id": self.request_id,
            "charger_id": self.charger_id,
            "charger_name": self.charger.charger_name if self.charger else None,
            "resident_name": self.request.resident.user.name if self.request and self.request.resident and self.request.resident.user else None,
            "vehicle_name": self.request.ev.vehicle_name if self.request and self.request.ev else None,
            "scheduled_start": self.scheduled_start.isoformat() if self.scheduled_start else None,
            "scheduled_end": self.scheduled_end.isoformat() if self.scheduled_end else None,
            "allocated_power": self.allocated_power,
            "priority_score": self.priority_score,
            "status": self.status,
            "allocation_reason": self.allocation_reason,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
