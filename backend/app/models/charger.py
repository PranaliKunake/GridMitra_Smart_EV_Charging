from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class Charger(db.Model):
    __tablename__ = "chargers"

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    charger_name = db.Column(db.String(100), nullable=False)  # e.g., "Charger Bay A-01"
    location = db.Column(db.String(100), nullable=False)  # e.g., "Podium P1, Pillar 14"
    charger_type = db.Column(db.String(50), default="Type 2 AC", nullable=False)  # "Type 2 AC", "CCS2 DC", "15A Socket"
    power_rating = db.Column(db.Float, nullable=False, default=7.4)  # kW (e.g., 3.3, 7.4, 11.0, 22.0)
    status = db.Column(db.String(50), default="Available", nullable=False)  # "Available", "Occupied", "Charging", "Reserved", "Offline", "Maintenance"
    connectivity_status = db.Column(db.String(50), default="Online", nullable=False)  # "Online", "Offline", "Degraded"
    current_session_id = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    society = db.relationship("Society", back_populates="chargers")
    sessions = db.relationship("ChargingSession", back_populates="charger", cascade="all, delete-orphan")
    schedules = db.relationship("ChargingSchedule", back_populates="charger", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "charger_name": self.charger_name,
            "location": self.location,
            "charger_type": self.charger_type,
            "power_rating": self.power_rating,
            "status": self.status,
            "connectivity_status": self.connectivity_status,
            "current_session_id": self.current_session_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
