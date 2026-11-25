from datetime import datetime, timezone
from backend.app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class Society(db.Model):
    __tablename__ = "societies"

    id = db.Column(db.Integer, primary_key=True)
    society_name = db.Column(db.String(150), nullable=False, index=True)
    address = db.Column(db.String(255), nullable=False)
    city = db.Column(db.String(100), default="Mumbai", nullable=False)
    number_of_flats = db.Column(db.Integer, default=50, nullable=False)
    number_of_buildings = db.Column(db.Integer, default=1, nullable=False)
    number_of_parking_spaces = db.Column(db.Integer, default=60, nullable=False)
    
    # Electrical capacity settings in kW
    sanctioned_load = db.Column(db.Float, default=100.0, nullable=False)
    configured_capacity = db.Column(db.Float, default=80.0, nullable=False)
    safety_reserve = db.Column(db.Float, default=15.0, nullable=False)
    current_estimated_building_load = db.Column(db.Float, default=30.0, nullable=False)
    
    # Solar settings
    solar_enabled = db.Column(db.Boolean, default=False, nullable=False)
    solar_capacity = db.Column(db.Float, default=0.0, nullable=False)

    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    users = db.relationship("User", back_populates="society", cascade="all, delete-orphan")
    buildings = db.relationship("Building", back_populates="society", cascade="all, delete-orphan")
    residents = db.relationship("Resident", back_populates="society", cascade="all, delete-orphan")
    chargers = db.relationship("Charger", back_populates="society", cascade="all, delete-orphan")
    tariffs = db.relationship("Tariff", back_populates="society", cascade="all, delete-orphan")
    settings = db.relationship("SocietySetting", back_populates="society", cascade="all, delete-orphan")
    meter_readings = db.relationship("MeterReading", back_populates="society", cascade="all, delete-orphan")
    solar_records = db.relationship("SolarData", back_populates="society", cascade="all, delete-orphan")
    energy_consumptions = db.relationship("EnergyConsumption", back_populates="society", cascade="all, delete-orphan")
    audit_logs = db.relationship("AuditLog", back_populates="society", cascade="all, delete-orphan")

    def to_dict(self):
        # Calculate available EV capacity
        available_ev_cap = max(0.0, round(self.configured_capacity - self.current_estimated_building_load - self.safety_reserve, 2))
        return {
            "id": self.id,
            "society_name": self.society_name,
            "address": self.address,
            "city": self.city,
            "number_of_flats": self.number_of_flats,
            "number_of_buildings": self.number_of_buildings,
            "number_of_parking_spaces": self.number_of_parking_spaces,
            "sanctioned_load": self.sanctioned_load,
            "configured_capacity": self.configured_capacity,
            "safety_reserve": self.safety_reserve,
            "current_estimated_building_load": self.current_estimated_building_load,
            "available_ev_capacity": available_ev_cap,
            "solar_enabled": self.solar_enabled,
            "solar_capacity": self.solar_capacity,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
