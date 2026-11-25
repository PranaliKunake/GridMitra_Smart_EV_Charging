from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class Tariff(db.Model):
    __tablename__ = "tariffs"

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    rate_per_kwh = db.Column(db.Float, default=11.5, nullable=False)  # Base rate INR/kWh
    off_peak_rate = db.Column(db.Float, default=8.5, nullable=False)  # INR/kWh (e.g., 23:00 - 06:00)
    peak_rate = db.Column(db.Float, default=14.0, nullable=False)  # INR/kWh (e.g., 18:00 - 22:00)
    effective_date = db.Column(db.DateTime, default=utc_now, nullable=False)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)

    society = db.relationship("Society", back_populates="tariffs")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "rate_per_kwh": self.rate_per_kwh,
            "off_peak_rate": self.off_peak_rate,
            "peak_rate": self.peak_rate,
            "effective_date": self.effective_date.isoformat() if self.effective_date else None,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
