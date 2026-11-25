from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class MeterReading(db.Model):
    __tablename__ = "meter_readings"

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    reading_type = db.Column(db.String(50), nullable=False)  # "BUILDING_LOAD", "EV_LOAD", "GRID_TOTAL", "VOLTAGE", "FREQUENCY"
    reading_value = db.Column(db.Float, nullable=False)
    unit = db.Column(db.String(20), default="kW", nullable=False)
    timestamp = db.Column(db.DateTime, default=utc_now, nullable=False, index=True)
    source = db.Column(db.String(50), default="Simulated Smart Meter", nullable=False)
    simulated = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)

    society = db.relationship("Society", back_populates="meter_readings")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "reading_type": self.reading_type,
            "reading_value": self.reading_value,
            "unit": self.unit,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "source": self.source,
            "simulated": self.simulated,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
