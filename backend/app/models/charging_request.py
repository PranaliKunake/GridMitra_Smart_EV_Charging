from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class ChargingRequest(db.Model):
    __tablename__ = "charging_requests"

    id = db.Column(db.Integer, primary_key=True)
    resident_id = db.Column(db.Integer, db.ForeignKey("residents.id", ondelete="CASCADE"), nullable=False, index=True)
    ev_id = db.Column(db.Integer, db.ForeignKey("evs.id", ondelete="CASCADE"), nullable=False, index=True)
    requested_energy = db.Column(db.Float, nullable=False)  # kWh
    current_battery = db.Column(db.Float, nullable=False)  # %
    target_battery = db.Column(db.Float, nullable=False, default=100.0)  # %
    departure_time = db.Column(db.DateTime, nullable=False)
    urgency = db.Column(db.String(50), default="Normal", nullable=False)  # "Low", "Normal", "High", "Emergency"
    charging_preference = db.Column(db.String(50), default="Balanced", nullable=False)  # "Fastest", "Balanced", "Solar-Optimized", "Economy"
    notes = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), default="Submitted", nullable=False)  # "Submitted", "Waiting", "Scheduled", "Charging", "Completed", "Cancelled", "Unable to schedule"
    
    assigned_charger_id = db.Column(db.Integer, db.ForeignKey("chargers.id", ondelete="SET NULL"), nullable=True)
    estimated_start = db.Column(db.DateTime, nullable=True)
    estimated_completion = db.Column(db.DateTime, nullable=True)
    estimated_cost = db.Column(db.Float, default=0.0, nullable=False)
    
    # FairShare transparency scores
    fairness_score = db.Column(db.Float, default=0.0, nullable=False)
    priority_score = db.Column(db.Float, default=0.0, nullable=False)
    allocation_reason = db.Column(db.Text, nullable=True)

    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    resident = db.relationship("Resident", back_populates="charging_requests")
    ev = db.relationship("EV", back_populates="charging_requests")
    assigned_charger = db.relationship("Charger", foreign_keys=[assigned_charger_id])
    schedule = db.relationship("ChargingSchedule", back_populates="request", uselist=False, cascade="all, delete-orphan")
    session = db.relationship("ChargingSession", back_populates="request", uselist=False)

    def to_dict(self):
        return {
            "id": self.id,
            "resident_id": self.resident_id,
            "resident_name": self.resident.user.name if self.resident and self.resident.user else None,
            "flat_number": self.resident.flat_number if self.resident else None,
            "ev_id": self.ev_id,
            "vehicle_name": self.ev.vehicle_name if self.ev else None,
            "requested_energy": self.requested_energy,
            "current_battery": self.current_battery,
            "target_battery": self.target_battery,
            "departure_time": self.departure_time.isoformat() if self.departure_time else None,
            "urgency": self.urgency,
            "charging_preference": self.charging_preference,
            "notes": self.notes,
            "status": self.status,
            "assigned_charger_id": self.assigned_charger_id,
            "assigned_charger_name": self.assigned_charger.charger_name if self.assigned_charger else None,
            "estimated_start": self.estimated_start.isoformat() if self.estimated_start else None,
            "estimated_completion": self.estimated_completion.isoformat() if self.estimated_completion else None,
            "estimated_cost": self.estimated_cost,
            "fairness_score": self.fairness_score,
            "priority_score": self.priority_score,
            "allocation_reason": self.allocation_reason,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
