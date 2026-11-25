import os
from flask import Flask, jsonify
from backend.app.config import config_by_name
from backend.app.extensions import db, migrate, cors
from backend.app.utils.response import error_response, success_response

def create_app(config_name: str = None) -> Flask:
    if config_name is None:
        config_name = os.getenv("FLASK_ENV", "default")

    app = Flask(__name__)
    app.config.from_object(config_by_name.get(config_name, config_by_name["default"]))

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config.get("CORS_ORIGINS", "*")}})

    # Import models so Alembic / SQLAlchemy detects them
    from backend.app import models  # noqa: F401

    # Register blueprints
    register_blueprints(app)

    # Register error handlers
    register_error_handlers(app)

    # Health check endpoints
    @app.route("/api/health", methods=["GET"])
    @app.route("/api/v1/health", methods=["GET"])
    def health_check():
        return success_response(
            data={"status": "healthy", "service": "GridMitra Smart EV Energy Management Platform"},
            message="GridMitra API is operational",
        )

    return app

def register_blueprints(app: Flask):
    from backend.app.routes.auth_routes import auth_bp
    from backend.app.routes.resident_routes import resident_bp
    from backend.app.routes.admin_routes import admin_bp
    from backend.app.routes.ev_routes import ev_bp
    from backend.app.routes.charger_routes import charger_bp
    from backend.app.routes.charging_routes import charging_bp, sessions_bp
    from backend.app.routes.capacity_routes import capacity_bp
    from backend.app.routes.fairshare_routes import fairshare_bp
    from backend.app.routes.emergency_routes import emergency_bp
    from backend.app.routes.prediction_routes import prediction_bp
    from backend.app.routes.solar_routes import solar_bp
    from backend.app.routes.analytics_routes import analytics_bp
    from backend.app.routes.notification_routes import notification_bp
    from backend.app.routes.simulation_routes import simulation_bp

    blueprints = [
        (auth_bp, "auth", "/auth"),
        (resident_bp, "resident", "/resident"),
        (admin_bp, "admin", "/admin"),
        (ev_bp, "evs", "/evs"),
        (charger_bp, "chargers", "/chargers"),
        (charging_bp, "charging", "/charging"),
        (sessions_bp, "sessions", "/sessions"),
        (capacity_bp, "capacity", "/capacity"),
        (fairshare_bp, "fairshare", "/fairshare"),
        (emergency_bp, "emergency", "/emergency"),
        (prediction_bp, "predictions", "/predictions"),
        (solar_bp, "solar", "/solar"),
        (analytics_bp, "analytics", "/analytics"),
        (notification_bp, "notifications", "/notifications"),
        (simulation_bp, "simulation", "/simulation"),
    ]

    for bp, name, prefix in blueprints:
        # Standard v1 prefix
        app.register_blueprint(bp, url_prefix=f"/api/v1{prefix}")
        # Legacy/direct prefix alias support
        app.register_blueprint(bp, url_prefix=f"/api{prefix}", name=f"{name}_legacy")

def register_error_handlers(app: Flask):
    @app.errorhandler(404)
    def not_found_error(error):
        return error_response("Endpoint or resource not found", status_code=404)

    @app.errorhandler(405)
    def method_not_allowed_error(error):
        return error_response("Method not allowed for this endpoint", status_code=405)

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return error_response("Internal server error", errors=[str(error)], status_code=500)
