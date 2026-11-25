import pytest
from datetime import datetime, timezone
from backend.app.extensions import db
from backend.app.models import (
    User, Society, Building, Resident, EV, Charger,
    ChargingRequest, ChargingSchedule, ChargingSession,
    MeterReading, EnergyConsumption, SolarData,
    SolarCreditTransaction, Notification, Tariff,
    SocietySetting, AuditLog
)

def test_all_17_models_instantiation(app):
    with app.app_context():
        # 1. Society
        soc = Society(
            society_name="Test Galaxy Heights",
            address="Link Road, Andheri West",
            city="Mumbai",
            number_of_flats=60,
            sanctioned_load=120.0,
            configured_capacity=90.0,
            safety_reserve=15.0,
        )
        db.session.add(soc)
        db.session.flush()
        assert soc.id is not None
        assert soc.to_dict()["available_ev_capacity"] == 45.0

        # 2. Building
        bld = Building(society_id=soc.id, building_name="Tower 1", flats_count=30)
        db.session.add(bld)
        db.session.flush()
        assert bld.id is not None

        # 3. User
        usr = User(
            name="Karan Malhotra",
            email="karan@malhotra.in",
            password_hash="fakehash",
            role="RESIDENT",
            society_id=soc.id,
            flat_number="101",
        )
        db.session.add(usr)
        db.session.flush()
        assert usr.id is not None

        # 4. Resident
        res = Resident(
            user_id=usr.id,
            society_id=soc.id,
            building_id=bld.id,
            flat_number="101",
            parking_slot="P-01",
        )
        db.session.add(res)
        db.session.flush()
        assert res.id is not None

        # 5. EV
        ev = EV(
            resident_id=res.id,
            vehicle_name="MG ZS EV",
            vehicle_model="Exclusive",
            battery_capacity=50.3,
            current_battery_percentage=40.0,
        )
        db.session.add(ev)
        db.session.flush()
        assert ev.id is not None

        # 6. Charger
        chg = Charger(
            society_id=soc.id,
            charger_name="Bay 1 Charger",
            location="B1-Slot 1",
            power_rating=7.4,
            status="Available",
        )
        db.session.add(chg)
        db.session.flush()
        assert chg.id is not None

        # 7. ChargingRequest
        now = datetime.now(timezone.utc)
        req = ChargingRequest(
            resident_id=res.id,
            ev_id=ev.id,
            requested_energy=20.0,
            current_battery=40.0,
            target_battery=80.0,
            departure_time=now,
            urgency="Normal",
        )
        db.session.add(req)
        db.session.flush()
        assert req.id is not None

        # 8. ChargingSchedule
        sched = ChargingSchedule(
            society_id=soc.id,
            request_id=req.id,
            charger_id=chg.id,
            scheduled_start=now,
            scheduled_end=now,
            allocated_power=7.4,
        )
        db.session.add(sched)
        db.session.flush()
        assert sched.id is not None

        # 9. ChargingSession
        sess = ChargingSession(
            request_id=req.id,
            resident_id=res.id,
            ev_id=ev.id,
            charger_id=chg.id,
            start_time=now,
            energy_delivered=15.0,
            starting_battery_percentage=40.0,
        )
        db.session.add(sess)
        db.session.flush()
        assert sess.id is not None

        # 10. MeterReading
        mr = MeterReading(
            society_id=soc.id,
            reading_type="GRID_TOTAL",
            reading_value=45.2,
        )
        db.session.add(mr)
        db.session.flush()
        assert mr.id is not None

        # 11. EnergyConsumption
        ec = EnergyConsumption(
            society_id=soc.id,
            building_load=30.0,
            ev_load=15.2,
            total_load=45.2,
            available_capacity=44.8,
        )
        db.session.add(ec)
        db.session.flush()
        assert ec.id is not None

        # 12. SolarData
        sd = SolarData(
            society_id=soc.id,
            generation=12.5,
            available_surplus=5.0,
        )
        db.session.add(sd)
        db.session.flush()
        assert sd.id is not None

        # 13. SolarCreditTransaction
        sct = SolarCreditTransaction(
            resident_id=res.id,
            session_id=sess.id,
            credits_earned=10.0,
        )
        db.session.add(sct)
        db.session.flush()
        assert sct.id is not None

        # 14. Notification
        notif = Notification(
            user_id=usr.id,
            title="Slot Confirmed",
            message="Your charging begins at 8 PM.",
        )
        db.session.add(notif)
        db.session.flush()
        assert notif.id is not None

        # 15. Tariff
        tar = Tariff(
            society_id=soc.id,
            rate_per_kwh=11.0,
        )
        db.session.add(tar)
        db.session.flush()
        assert tar.id is not None

        # 16. SocietySetting
        sett = SocietySetting(
            society_id=soc.id,
            key="test_key",
            value="test_val",
        )
        db.session.add(sett)
        db.session.flush()
        assert sett.id is not None

        # 17. AuditLog
        al = AuditLog(
            user_id=usr.id,
            society_id=soc.id,
            action="TEST_ACTION",
            description="Testing log entry",
        )
        db.session.add(al)
        db.session.flush()
        assert al.id is not None

        # Clean rollback test
        db.session.rollback()
