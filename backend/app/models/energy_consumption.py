from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class EnergyConsumption(db.Model):
    __tablename__ = "energy_consumptions"

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    timestamp = db.Column(db.DateTime, default=utc_now, nullable=False, index=True)
    building_load = db.Column(db.Float, nullable=False)  # kW
    ev_load = db.Column(db.Float, nullable=False)  # kW
    total_load = db.Column(db.Float, nullable=False)  # kW
    available_capacity = db.Column(db.Float, nullable=False)  # kW
    solar_contribution = db.Column(db.Float, default=0.0, nullable=False)  # kW
    simulated = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)

    society = db.relationship("Society", back_populates="energy_consumptions")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "building_load": round(self.building_load, 2),
            "ev_load": round(self.ev_load, 2),
            "total_load": round(self.total_load, 2),
            "available_capacity": round(self.available_capacity, 2),
            "solar_contribution": round(self.solar_contribution, 2),
            "simulated": self.simulated,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
