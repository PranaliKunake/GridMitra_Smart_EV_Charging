from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class Building(db.Model):
    __tablename__ = "buildings"

    id = db.Column(db.Integer, primary_key=True)
    society_id = db.Column(db.Integer, db.ForeignKey("societies.id", ondelete="CASCADE"), nullable=False, index=True)
    building_name = db.Column(db.String(100), nullable=False)
    total_floors = db.Column(db.Integer, default=15, nullable=False)
    flats_count = db.Column(db.Integer, default=30, nullable=False)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)

    society = db.relationship("Society", back_populates="buildings")
    residents = db.relationship("Resident", back_populates="building")

    def to_dict(self):
        return {
            "id": self.id,
            "society_id": self.society_id,
            "building_name": self.building_name,
            "total_floors": self.total_floors,
            "flats_count": self.flats_count,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
