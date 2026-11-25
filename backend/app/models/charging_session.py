from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class ChargingSession(db.Model):
    __tablename__ = "charging_sessions"

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(db.Integer, db.ForeignKey("charging_requests.id", ondelete="SET NULL"), nullable=True, index=True)
    resident_id = db.Column(db.Integer, db.ForeignKey("residents.id", ondelete="CASCADE"), nullable=False, index=True)
    ev_id = db.Column(db.Integer, db.ForeignKey("evs.id", ondelete="CASCADE"), nullable=False, index=True)
    charger_id = db.Column(db.Integer, db.ForeignKey("chargers.id", ondelete="CASCADE"), nullable=False, index=True)
    
    start_time = db.Column(db.DateTime, default=utc_now, nullable=False)
    end_time = db.Column(db.DateTime, nullable=True)
    energy_delivered = db.Column(db.Float, default=0.0, nullable=False)  # kWh
    cost = db.Column(db.Float, default=0.0, nullable=False)  # INR
    status = db.Column(db.String(50), default="Charging", nullable=False)  # "Charging", "Paused", "Completed", "Stopped", "Faulted"
    
    starting_battery_percentage = db.Column(db.Float, nullable=False)
    ending_battery_percentage = db.Column(db.Float, nullable=True)
    current_power = db.Column(db.Float, default=0.0, nullable=False)  # kW
    energy_source = db.Column(db.String(50), default="Grid", nullable=False)  # "Grid", "Solar-Assisted", "Solar-Only"
    solar_energy_used = db.Column(db.Float, default=0.0, nullable=False)  # kWh

    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    resident = db.relationship("Resident", back_populates="charging_sessions")
    ev = db.relationship("EV", back_populates="charging_sessions")
    charger = db.relationship("Charger", back_populates="sessions")
    request = db.relationship("ChargingRequest", back_populates="session")
    solar_credit_transactions = db.relationship("SolarCreditTransaction", back_populates="session")

    def to_dict(self):
        duration_minutes = 0
        if self.start_time:
            st = self.start_time.replace(tzinfo=timezone.utc) if self.start_time.tzinfo is None else self.start_time
            et = self.end_time
            if et is not None and et.tzinfo is None:
                et = et.replace(tzinfo=timezone.utc)
            if et is None:
                et = utc_now()
            duration_minutes = round((et - st).total_seconds() / 60, 1)

        return {
            "id": self.id,
            "request_id": self.request_id,
            "resident_id": self.resident_id,
            "resident_name": self.resident.user.name if self.resident and self.resident.user else None,
            "flat_number": self.resident.flat_number if self.resident else None,
            "ev_id": self.ev_id,
            "vehicle_name": self.ev.vehicle_name if self.ev else None,
            "charger_id": self.charger_id,
            "charger_name": self.charger.charger_name if self.charger else None,
            "start_time": self.start_time.isoformat() if self.start_time else None,
            "end_time": self.end_time.isoformat() if self.end_time else None,
            "duration_minutes": duration_minutes,
            "energy_delivered": round(self.energy_delivered, 2),
            "cost": round(self.cost, 2),
            "status": self.status,
            "starting_battery_percentage": self.starting_battery_percentage,
            "ending_battery_percentage": self.ending_battery_percentage,
            "current_power": round(self.current_power, 2),
            "energy_source": self.energy_source,
            "solar_energy_used": round(self.solar_energy_used, 2),
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
