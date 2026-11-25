from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class EV(db.Model):
    __tablename__ = "evs"

    id = db.Column(db.Integer, primary_key=True)
    resident_id = db.Column(db.Integer, db.ForeignKey("residents.id", ondelete="CASCADE"), nullable=False, index=True)
    vehicle_name = db.Column(db.String(100), nullable=False)  # e.g., "Tata Nexon EV", "Ather 450X"
    vehicle_model = db.Column(db.String(100), nullable=False)  # e.g., "Empowered Plus"
    vehicle_type = db.Column(db.String(10), default="4W", nullable=False)  # "2W" or "4W"
    registration_number = db.Column(db.String(50), nullable=True)  # e.g., "MH-01-EE-4521"
    battery_capacity = db.Column(db.Float, nullable=False)  # kWh (e.g. 40.5 for Nexon, 3.7 for Ather)
    current_battery_percentage = db.Column(db.Float, nullable=False, default=50.0)
    max_charging_rate = db.Column(db.Float, default=7.4, nullable=False)  # kW
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    resident = db.relationship("Resident", back_populates="evs")
    charging_requests = db.relationship("ChargingRequest", back_populates="ev", cascade="all, delete-orphan")
    charging_sessions = db.relationship("ChargingSession", back_populates="ev", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "resident_id": self.resident_id,
            "resident_name": self.resident.user.name if self.resident and self.resident.user else None,
            "flat_number": self.resident.flat_number if self.resident else None,
            "vehicle_name": self.vehicle_name,
            "vehicle_model": self.vehicle_model,
            "vehicle_type": self.vehicle_type,
            "registration_number": self.registration_number,
            "battery_capacity": self.battery_capacity,
            "current_battery_percentage": self.current_battery_percentage,
            "max_charging_rate": self.max_charging_rate,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
