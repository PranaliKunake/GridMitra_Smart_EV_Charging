from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class SolarData(db.Model):
    __tablename__ = "solar_data"

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    generation = db.Column(db.Float, nullable=False)  # kW
    available_surplus = db.Column(db.Float, nullable=False)  # kW
    timestamp = db.Column(db.DateTime, default=utc_now, nullable=False, index=True)
    source = db.Column(db.String(50), default="Rooftop Inverter Simulation", nullable=False)
    simulated = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)

    society = db.relationship("Society", back_populates="solar_records")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "generation": round(self.generation, 2),
            "available_surplus": round(self.available_surplus, 2),
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "source": self.source,
            "simulated": self.simulated,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
