from datetime import datetime, timedelta, timezone
from backend.app.extensions import db
from backend.app.models.user import User
from backend.app.models.society import Society
from backend.app.models.building import Building
from backend.app.models.resident import Resident
from backend.app.models.ev import EV
from backend.app.models.charger import Charger
from backend.app.models.charging_request import ChargingRequest
from backend.app.models.charging_schedule import ChargingSchedule
from backend.app.models.charging_session import ChargingSession
from backend.app.models.meter_reading import MeterReading
from backend.app.models.energy_consumption import EnergyConsumption
from backend.app.models.solar import SolarData
from backend.app.models.solar_credit_transaction import SolarCreditTransaction
from backend.app.models.notification import Notification
from backend.app.models.tariff import Tariff
from backend.app.models.society_setting import SocietySetting
from backend.app.models.audit_log import AuditLog
from backend.app.utils.security import hash_password

def seed_demo_data(app=None):
    """Seed comprehensive demo data idempotently."""
    print("🌱 Starting GridMitra idempotent demo data seeding...")

    # Ensure tables exist
    db.create_all()

    # Clear previous seed data cleanly in reverse dependency order
    SolarCreditTransaction.query.delete()
    ChargingSession.query.delete()
    ChargingSchedule.query.delete()
    ChargingRequest.query.delete()
    Notification.query.delete()
    AuditLog.query.delete()
    MeterReading.query.delete()
    EnergyConsumption.query.delete()
    SolarData.query.delete()
    Tariff.query.delete()
    SocietySetting.query.delete()
    EV.query.delete()
    Resident.query.delete()
    User.query.delete()
    Charger.query.delete()
    Building.query.delete()
    Society.query.delete()
    db.session.commit()

    now = datetime.now(timezone.utc)
    demo_password_hash = hash_password("Password@123")

    # ==========================================
    # 1. SOCIETY A: Small Society (50 flats, 3 chargers)
    # ==========================================
    society_small = Society(
        society_name="Sea Breeze Co-operative Housing Society",
        address="14 Cadell Road, Prabhadevi, Dadar West",
        city="Mumbai",
        number_of_flats=50,
        number_of_buildings=1,
        number_of_parking_spaces=60,
        sanctioned_load=80.0,       # 80 kW
        configured_capacity=65.0,   # 65 kW max allocated
        safety_reserve=12.0,        # 12 kW electrical safety reserve
        current_estimated_building_load=28.0,  # 28 kW non-EV building load
        solar_enabled=False,        # Grid-First, retro-fit ready
        solar_capacity=0.0,
    )
    db.session.add(society_small)
    db.session.flush()

    # Wing A for Small Society
    wing_a = Building(
        society_id=society_small.id,
        building_name="Tower A (Sea View)",
        total_floors=14,
        flats_count=50,
    )
    db.session.add(wing_a)
    db.session.flush()

    # Tariffs for Small Society
    tariff_small = Tariff(
        society_id=society_small.id,
        rate_per_kwh=11.5,
        off_peak_rate=8.5,
        peak_rate=14.0,
        effective_date=now - timedelta(days=30),
        is_active=True,
    )
    db.session.add(tariff_small)

    # Society settings for Small Society
    small_settings = [
        ("max_charging_duration_hours", "6", "CHARGING"),
        ("fairshare_urgency_weight", "0.35", "FAIRSHARE"),
        ("fairshare_deadline_weight", "0.25", "FAIRSHARE"),
        ("fairshare_energy_weight", "0.20", "FAIRSHARE"),
        ("fairshare_fairness_weight", "0.20", "FAIRSHARE"),
        ("emergency_boost_allowed", "true", "EMERGENCY"),
        ("emergency_max_kw", "15.0", "EMERGENCY"),
    ]
    for key, val, cat in small_settings:
        db.session.add(SocietySetting(society_id=society_small.id, key=key, value=val, category=cat))

    # 3 Chargers for Small Society
    chargers_small = [
        Charger(
            society_id=society_small.id,
            charger_name="Charger SB-01 (AC-7.4kW)",
            location="Ground Parking Slot B-01",
            charger_type="Type 2 AC",
            power_rating=7.4,
            status="Available",
            connectivity_status="Online",
        ),
        Charger(
            society_id=society_small.id,
            charger_name="Charger SB-02 (AC-7.4kW)",
            location="Ground Parking Slot B-02",
            charger_type="Type 2 AC",
            power_rating=7.4,
            status="Charging",
            connectivity_status="Online",
        ),
        Charger(
            society_id=society_small.id,
            charger_name="Charger SB-03 (Slow-3.3kW)",
            location="Ground Parking Slot B-03",
            charger_type="15A Socket",
            power_rating=3.3,
            status="Available",
            connectivity_status="Online",
        ),
    ]
    db.session.add_all(chargers_small)
    db.session.flush()

    # ==========================================
    # 2. SOCIETY B: Large Society (200 flats, 20 chargers, Solar-Enabled)
    # ==========================================
    society_large = Society(
        society_name="Hiranandani Heritage Heights CHS",
        address="Central Boulevard, Hiranandani Gardens, Powai",
        city="Mumbai",
        number_of_flats=200,
        number_of_buildings=4,
        number_of_parking_spaces=250,
        sanctioned_load=350.0,      # 350 kW
        configured_capacity=280.0,  # 280 kW max allocated
        safety_reserve=40.0,        # 40 kW electrical safety buffer
        current_estimated_building_load=115.0, # 115 kW non-EV building load
        solar_enabled=True,         # Solar-Optional enabled
        solar_capacity=45.0,        # 45 kW rooftop solar array
    )
    db.session.add(society_large)
    db.session.flush()

    # 4 Towers for Large Society
    towers = []
    for i, t_name in enumerate(["Tower Cypress", "Tower Birch", "Tower Aspen", "Tower Magnolia"], 1):
        t = Building(
            society_id=society_large.id,
            building_name=t_name,
            total_floors=25,
            flats_count=50,
        )
        towers.append(t)
    db.session.add_all(towers)
    db.session.flush()

    # Tariffs for Large Society
    tariff_large = Tariff(
        society_id=society_large.id,
        rate_per_kwh=10.8,
        off_peak_rate=8.0,
        peak_rate=13.5,
        effective_date=now - timedelta(days=60),
        is_active=True,
    )
    db.session.add(tariff_large)

    # Large Society Settings
    large_settings = [
        ("max_charging_duration_hours", "8", "CHARGING"),
        ("fairshare_urgency_weight", "0.30", "FAIRSHARE"),
        ("fairshare_deadline_weight", "0.30", "FAIRSHARE"),
        ("fairshare_energy_weight", "0.20", "FAIRSHARE"),
        ("fairshare_fairness_weight", "0.20", "FAIRSHARE"),
        ("emergency_boost_allowed", "true", "EMERGENCY"),
        ("emergency_max_kw", "30.0", "EMERGENCY"),
        ("solar_credit_multiplier", "1.5", "SOLAR"),
        ("solar_credits_per_kwh", "2.0", "SOLAR"),
    ]
    for key, val, cat in large_settings:
        db.session.add(SocietySetting(society_id=society_large.id, key=key, value=val, category=cat))

    # 20 Chargers for Large Society
    chargers_large = []
    for i in range(1, 21):
        if i in [1, 2, 3, 4]:
            c_type = "CCS2 DC"
            rating = 25.0
            loc = f"Basement B1 - Fast Bay {i:02d}"
        elif i in [19, 20]:
            c_type = "15A Socket"
            rating = 3.3
            loc = f"Podium P2 - 2W Bay {i:02d}"
        else:
            c_type = "Type 2 AC"
            rating = 7.4
            loc = f"Podium P1 - Standard Bay {i:02d}"

        status = "Available"
        if i in [2, 5, 8]:
            status = "Charging"
        elif i == 11:
            status = "Occupied"
        elif i == 17:
            status = "Maintenance"

        chargers_large.append(
            Charger(
                society_id=society_large.id,
                charger_name=f"Charger HH-{i:02d} ({c_type})",
                location=loc,
                charger_type=c_type,
                power_rating=rating,
                status=status,
                connectivity_status="Online" if i != 17 else "Offline",
            )
        )
    db.session.add_all(chargers_large)
    db.session.flush()

    # ==========================================
    # 3. USERS & DEMO ACCOUNTS
    # ==========================================
    # A. Society Admin (Small & Large)
    admin_user = User(
        name="Rajesh Kulkarni (Secretary)",
        email="admin@gridmitra.in",
        password_hash=demo_password_hash,
        role="SOCIETY_ADMIN",
        society_id=society_small.id,
        flat_number="A-101",
        phone_number="+91 98201 12345",
        is_active=True,
    )
    db.session.add(admin_user)

    # B. Simulation Operator
    operator_user = User(
        name="Dev Simulation Controller",
        email="operator@gridmitra.in",
        password_hash=demo_password_hash,
        role="SIMULATION_OPERATOR",
        society_id=society_small.id,
        flat_number="Admin Office",
        phone_number="+91 98200 00000",
        is_active=True,
    )
    db.session.add(operator_user)

    # C. Primary Resident (Demo EV Owner)
    resident_user = User(
        name="Aarav Mehta",
        email="resident@gridmitra.in",
        password_hash=demo_password_hash,
        role="RESIDENT",
        society_id=society_small.id,
        flat_number="A-402",
        phone_number="+91 98199 87654",
        is_active=True,
    )
    db.session.add(resident_user)
    db.session.flush()

    resident_profile = Resident(
        user_id=resident_user.id,
        society_id=society_small.id,
        building_id=wing_a.id,
        flat_number="A-402",
        parking_slot="P-12",
        solar_credit_balance=45.0,
    )
    db.session.add(resident_profile)
    db.session.flush()

    # Primary Resident's EV
    aarav_ev = EV(
        resident_id=resident_profile.id,
        vehicle_name="Tata Nexon EV Max",
        vehicle_model="Dark Edition",
        vehicle_type="4W",
        registration_number="MH-01-EE-4521",
        battery_capacity=40.5,
        current_battery_percentage=42.0,
        max_charging_rate=7.4,
    )
    db.session.add(aarav_ev)
    db.session.flush()

    # Additional Diverse Residents (Small & Large Societies)
    additional_residents_data = [
        {
            "name": "Priya Sharma",
            "email": "priya.sharma@gridmitra.in",
            "society": society_small,
            "building": wing_a,
            "flat": "A-701",
            "parking": "P-18",
            "ev_name": "MG ZS EV",
            "ev_model": "Excite",
            "ev_type": "4W",
            "reg": "MH-02-DZ-8812",
            "battery_cap": 50.3,
            "current_battery": 28.0,
            "solar_credits": 20.0,
        },
        {
            "name": "Vikram Patel",
            "email": "vikram.patel@gridmitra.in",
            "society": society_small,
            "building": wing_a,
            "flat": "A-303",
            "parking": "P-08",
            "ev_name": "Ather 450X",
            "ev_model": "Gen 3",
            "ev_type": "2W",
            "reg": "MH-01-CJ-1004",
            "battery_cap": 3.7,
            "current_battery": 65.0,
            "solar_credits": 15.0,
        },
        {
            "name": "Ananya Deshmukh",
            "email": "ananya.deshmukh@gridmitra.in",
            "society": society_large,
            "building": towers[0],
            "flat": "CY-1204",
            "parking": "B1-42",
            "ev_name": "Hyundai Ioniq 5",
            "ev_model": "RWD Long Range",
            "ev_type": "4W",
            "reg": "MH-03-EM-9920",
            "battery_cap": 72.6,
            "current_battery": 35.0,
            "solar_credits": 110.0,
        },
        {
            "name": "Rohan Iyer",
            "email": "rohan.iyer@gridmitra.in",
            "society": society_large,
            "building": towers[1],
            "flat": "BI-0802",
            "parking": "B1-78",
            "ev_name": "Ola S1 Pro",
            "ev_model": "Gen 2",
            "ev_type": "2W",
            "reg": "MH-03-FA-3211",
            "battery_cap": 4.0,
            "current_battery": 50.0,
            "solar_credits": 35.0,
        },
    ]

    extra_evs = []
    for r_data in additional_residents_data:
        u = User(
            name=r_data["name"],
            email=r_data["email"],
            password_hash=demo_password_hash,
            role="RESIDENT",
            society_id=r_data["society"].id,
            flat_number=r_data["flat"],
            phone_number="+91 98333 44556",
            is_active=True,
        )
        db.session.add(u)
        db.session.flush()

        res = Resident(
            user_id=u.id,
            society_id=r_data["society"].id,
            building_id=r_data["building"].id,
            flat_number=r_data["flat"],
            parking_slot=r_data["parking"],
            solar_credit_balance=r_data["solar_credits"],
        )
        db.session.add(res)
        db.session.flush()

        v = EV(
            resident_id=res.id,
            vehicle_name=r_data["ev_name"],
            vehicle_model=r_data["ev_model"],
            vehicle_type=r_data["ev_type"],
            registration_number=r_data["reg"],
            battery_capacity=r_data["battery_cap"],
            current_battery_percentage=r_data["current_battery"],
            max_charging_rate=3.3 if r_data["ev_type"] == "2W" else 7.4,
        )
        db.session.add(v)
        extra_evs.append(v)
    db.session.flush()

    # ==========================================
    # 4. ACTIVE SESSIONS & RECENT REQUESTS
    # ==========================================
    # Active session on Charger SB-02 for Priya Sharma
    priya_ev = extra_evs[0]
    priya_req = ChargingRequest(
        resident_id=priya_ev.resident_id,
        ev_id=priya_ev.id,
        requested_energy=25.0,
        current_battery=28.0,
        target_battery=80.0,
        departure_time=now + timedelta(hours=3),
        urgency="Normal",
        charging_preference="Balanced",
        status="Charging",
        assigned_charger_id=chargers_small[1].id,
        estimated_start=now - timedelta(minutes=45),
        estimated_completion=now + timedelta(hours=2, minutes=45),
        estimated_cost=287.5,
        fairness_score=82.0,
        priority_score=78.5,
        allocation_reason="Scheduled based on departure at 11:30 PM and optimal grid capacity",
    )
    db.session.add(priya_req)
    db.session.flush()

    active_session = ChargingSession(
        request_id=priya_req.id,
        resident_id=priya_ev.resident_id,
        ev_id=priya_ev.id,
        charger_id=chargers_small[1].id,
        start_time=now - timedelta(minutes=45),
        energy_delivered=5.55,
        cost=63.8,
        status="Charging",
        starting_battery_percentage=28.0,
        current_power=7.4,
        energy_source="Grid",
    )
    db.session.add(active_session)
    chargers_small[1].current_session_id = active_session.id

    # Pending request for Aarav Mehta (demo resident)
    aarav_req = ChargingRequest(
        resident_id=resident_profile.id,
        ev_id=aarav_ev.id,
        requested_energy=18.0,
        current_battery=42.0,
        target_battery=85.0,
        departure_time=now + timedelta(hours=8),
        urgency="Normal",
        charging_preference="Balanced",
        notes="Office commute next morning via Western Express Highway",
        status="Scheduled",
        assigned_charger_id=chargers_small[0].id,
        estimated_start=now + timedelta(hours=1),
        estimated_completion=now + timedelta(hours=3, minutes=30),
        estimated_cost=207.0,
        fairness_score=88.5,
        priority_score=81.0,
        allocation_reason="Assigned to Charger SB-01 starting 21:30. Balanced load distribution.",
    )
    db.session.add(aarav_req)
    db.session.flush()

    aarav_sched = ChargingSchedule(
        society_id=society_small.id,
        request_id=aarav_req.id,
        charger_id=chargers_small[0].id,
        scheduled_start=now + timedelta(hours=1),
        scheduled_end=now + timedelta(hours=3, minutes=30),
        allocated_power=7.4,
        priority_score=81.0,
        status="Scheduled",
        allocation_reason="Standard FairShare allocation for morning departure",
    )
    db.session.add(aarav_sched)

    # Completed historical sessions for Aarav
    for d in [1, 3, 5]:
        past_start = now - timedelta(days=d, hours=4)
        past_end = past_start + timedelta(hours=3, minutes=15)
        energy = round(21.5 + d * 0.7, 2)
        past_sess = ChargingSession(
            resident_id=resident_profile.id,
            ev_id=aarav_ev.id,
            charger_id=chargers_small[0].id,
            start_time=past_start,
            end_time=past_end,
            energy_delivered=energy,
            cost=round(energy * 11.5, 2),
            status="Completed",
            starting_battery_percentage=30.0,
            ending_battery_percentage=85.0,
            current_power=0.0,
            energy_source="Grid",
        )
        db.session.add(past_sess)

    # ==========================================
    # 5. METER READINGS & ENERGY CONSUMPTION HISTORY
    # ==========================================
    for h in range(24, 0, -2):
        hist_time = now - timedelta(hours=h)
        b_load = round(25.0 + 8.0 * ((h % 6) / 6), 1)
        ev_l = 7.4 if (h % 4 == 0) else 14.8
        tot_l = b_load + ev_l
        avail = max(0.0, round(65.0 - b_load - 12.0, 1))

        # Meter reading
        mr = MeterReading(
            society_id=society_small.id,
            reading_type="GRID_TOTAL",
            reading_value=tot_l,
            unit="kW",
            timestamp=hist_time,
            source="Main Incomer Smart Meter",
            simulated=True,
        )
        db.session.add(mr)

        ec = EnergyConsumption(
            society_id=society_small.id,
            timestamp=hist_time,
            building_load=b_load,
            ev_load=ev_l,
            total_load=tot_l,
            available_capacity=avail,
            solar_contribution=0.0,
            simulated=True,
        )
        db.session.add(ec)

    # Solar Data & Consumption for Large Society
    for h in range(24, 0, -2):
        hist_time = now - timedelta(hours=h)
        hour_of_day = hist_time.hour
        # Solar peak between 10 AM and 4 PM
        solar_gen = 0.0
        if 8 <= hour_of_day <= 17:
            solar_gen = round(max(0.0, 42.0 * (1 - abs(13 - hour_of_day) / 5)), 1)
        surplus = max(0.0, round(solar_gen * 0.4, 1))

        sd = SolarData(
            society_id=society_large.id,
            generation=solar_gen,
            available_surplus=surplus,
            timestamp=hist_time,
            source="Rooftop Inverter Smart Gateway",
            simulated=True,
        )
        db.session.add(sd)

        ec_l = EnergyConsumption(
            society_id=society_large.id,
            timestamp=hist_time,
            building_load=110.0 + (hour_of_day % 5) * 4,
            ev_load=37.0 if (hour_of_day >= 18 or hour_of_day <= 7) else 15.0,
            total_load=(110.0 + (hour_of_day % 5) * 4) + 37.0 - (solar_gen * 0.5),
            available_capacity=max(0.0, round(280.0 - (110.0 + (hour_of_day % 5) * 4) - 40.0, 1)),
            solar_contribution=solar_gen,
            simulated=True,
        )
        db.session.add(ec_l)

    # ==========================================
    # 6. NOTIFICATIONS & AUDIT LOGS
    # ==========================================
    notifications_data = [
        (
            admin_user.id,
            "Evening Load Peak Projected",
            "ChargePredict forecasts high building demand between 19:30 and 21:00. Safety reserve is strictly maintained at 12 kW.",
            "Capacity",
        ),
        (
            resident_user.id,
            "Charging Request Scheduled",
            "Your charging slot for Tata Nexon EV (MH-01-EE-4521) is confirmed on Charger SB-01 starting 21:30.",
            "Schedule",
        ),
        (
            resident_user.id,
            "SolarCredits Earned",
            "You received 15 SolarCredits for off-peak energy alignment this week.",
            "Solar",
        ),
    ]
    for uid, title, msg, cat in notifications_data:
        n = Notification(
            user_id=uid,
            title=title,
            message=msg,
            category=cat,
            is_read=False,
        )
        db.session.add(n)

    audit_logs_data = [
        (admin_user.id, society_small.id, "CAPACITY_SETTINGS_UPDATED", "Configured available capacity set to 65.0 kW with 12.0 kW safety buffer."),
        (resident_user.id, society_small.id, "CHARGING_REQUEST_SUBMITTED", "Submitted charging request for Tata Nexon EV (18.0 kWh)."),
        (admin_user.id, society_small.id, "FAIRSHARE_SCHEDULE_COMPUTED", "FairShare AI recalculated evening schedule across 3 chargers."),
    ]
    for uid, sid, action, desc in audit_logs_data:
        al = AuditLog(
            user_id=uid,
            society_id=sid,
            action=action,
            description=desc,
            ip_address="127.0.0.1",
        )
        db.session.add(al)

    db.session.commit()
    print("✅ Seed completed successfully!")
    print("\n-----------------------------------------------------------")
    print("DEMO LOGIN CREDENTIALS:")
    print("1. Society Admin:")
    print("   Email:    admin@gridmitra.in")
    print("   Password: Password@123")
    print("   Role:     SOCIETY_ADMIN")
    print("\n2. Resident (EV Owner):")
    print("   Email:    resident@gridmitra.in")
    print("   Password: Password@123")
    print("   Role:     RESIDENT")
    print("\n3. Simulation Operator:")
    print("   Email:    operator@gridmitra.in")
    print("   Password: Password@123")
    print("   Role:     SIMULATION_OPERATOR")
    print("-----------------------------------------------------------\n")

if __name__ == "__main__":
    from backend.app import create_app
    app = create_app("default")
    with app.app_context():
        seed_demo_data(app)
