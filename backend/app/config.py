import os
from datetime import timedelta
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "gridmitra-dev-secret-key-change-in-prod-2026-super-secure")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "gridmitra-jwt-secret-key-2026-production-ready-32bytes-secure")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=int(os.getenv("JWT_ACCESS_EXPIRY_HOURS", "8")))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=int(os.getenv("JWT_REFRESH_EXPIRY_DAYS", "30")))
    
    # Database URL with clean SQLite fallback for local runs
    DATABASE_URL = os.getenv("DATABASE_URL")
    if not DATABASE_URL:
        db_path = BASE_DIR / "gridmitra.db"
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{db_path}"
    else:
        # In case postgres:// is used instead of postgresql://
        if DATABASE_URL.startswith("postgres://"):
            DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
        SQLALCHEMY_DATABASE_URI = DATABASE_URL

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
    } if not SQLALCHEMY_DATABASE_URI.startswith("sqlite") else {}

    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*").split(",")
    SIMULATION_DEFAULT_PROFILE = os.getenv("SIMULATION_DEFAULT_PROFILE", "SMALL_SOCIETY")

class DevelopmentConfig(Config):
    DEBUG = True

class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=15)

class ProductionConfig(Config):
    DEBUG = False

config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig,
}
