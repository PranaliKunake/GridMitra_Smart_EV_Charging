from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class SocietySetting(db.Model):
    __tablename__ = "society_settings"
    __table_args__ = (
        db.UniqueConstraint("society_id", "key", name="uq_society_setting_key"),
    )

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    key = db.Column(db.String(100), nullable=False, index=True)
    value = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), default="GENERAL", nullable=False)  # GENERAL, ELECTRICAL, CHARGING, SOLAR, FAIRSHARE, EMERGENCY
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    society = db.relationship("Society", back_populates="settings")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "key": self.key,
            "value": self.value,
            "category": self.category,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
