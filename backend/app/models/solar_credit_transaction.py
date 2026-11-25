from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class SolarCreditTransaction(db.Model):
    __tablename__ = "solar_credit_transactions"

    id = db.Column(db.Integer, primary_key=True)
    resident_id = db.Column(db.Integer, db.ForeignKey("residents.id", ondelete="CASCADE"), nullable=False, index=True)
    session_id = db.Column(db.Integer, db.ForeignKey("charging_sessions.id", ondelete="SET NULL"), nullable=True, index=True)
    credits_earned = db.Column(db.Float, nullable=False)
    transaction_type = db.Column(db.String(50), default="EARNED", nullable=False)  # "EARNED", "REDEEMED", "EXPIRED", "ADJUSTMENT"
    description = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False, index=True)

    resident = db.relationship("Resident", back_populates="solar_transactions")
    session = db.relationship("ChargingSession", back_populates="solar_credit_transactions")

    def to_dict(self):
        return {
            "id": self.id,
            "resident_id": self.resident_id,
            "session_id": self.session_id,
            "credits_earned": round(self.credits_earned, 2),
            "transaction_type": self.transaction_type,
            "description": self.description,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
