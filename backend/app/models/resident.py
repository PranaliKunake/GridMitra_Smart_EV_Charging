from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class Resident(db.Model):
    __tablename__ = "residents"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    building_id = db.Column(db.Integer, db.ForeignKey("buildings.id", ondelete="SET NULL"), nullable=True)
    flat_number = db.Column(db.String(50), nullable=False)
    parking_slot = db.Column(db.String(50), nullable=True)
    solar_credit_balance = db.Column(db.Float, default=0.0, nullable=False)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    user = db.relationship("User", back_populates="resident_profile")
    society = db.relationship("Society", back_populates="residents")
    building = db.relationship("Building", back_populates="residents")
    evs = db.relationship("EV", back_populates="resident", cascade="all, delete-orphan")
    charging_requests = db.relationship("ChargingRequest", back_populates="resident", cascade="all, delete-orphan")
    charging_sessions = db.relationship("ChargingSession", back_populates="resident", cascade="all, delete-orphan")
    solar_transactions = db.relationship("SolarCreditTransaction", back_populates="resident", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "name": self.user.name if self.user else None,
            "email": self.user.email if self.user else None,
            "phone_number": self.user.phone_number if self.user else None,
            "society_id": self.society_id,
            "society_name": self.society.society_name if self.society else None,
            "building_id": self.building_id,
            "building_name": self.building.building_name if self.building else None,
            "flat_number": self.flat_number,
            "parking_slot": self.parking_slot,
            "solar_credit_balance": self.solar_credit_balance,
            "ev_count": len(self.evs) if self.evs else 0,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
