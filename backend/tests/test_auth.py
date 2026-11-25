import json
import pytest
from backend.app.models.user import User

def test_register_resident_success(client, app):
    payload = {
        "name": "Nikhil Sharma",
        "email": "nikhil.test@gridmitra.in",
        "password": "Password@123",
        "role": "RESIDENT",
        "flat_number": "B-302",
        "phone_number": "+91 99887 76655",
    }
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 201
    data = res.get_json()
    assert data["success"] is True
    assert "access_token" in data["data"]
    assert "refresh_token" in data["data"]
    assert data["data"]["user"]["email"] == "nikhil.test@gridmitra.in"
    assert data["data"]["user"]["role"] == "RESIDENT"

def test_register_duplicate_email(client, app):
    payload = {
        "name": "Duplicate User",
        "email": "nikhil.test@gridmitra.in",
        "password": "Password@123",
        "role": "RESIDENT",
    }
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 409
    data = res.get_json()
    assert data["success"] is False

def test_login_success(client, app):
    payload = {
        "email": "nikhil.test@gridmitra.in",
        "password": "Password@123",
    }
    res = client.post("/api/v1/auth/login", json=payload)
    assert res.status_code == 200
    data = res.get_json()
    assert data["success"] is True
    assert "access_token" in data["data"]
    assert data["data"]["user"]["name"] == "Nikhil Sharma"

def test_login_invalid_password(client, app):
    payload = {
        "email": "nikhil.test@gridmitra.in",
        "password": "WrongPassword!",
    }
    res = client.post("/api/v1/auth/login", json=payload)
    assert res.status_code == 401
    data = res.get_json()
    assert data["success"] is False

def test_refresh_token(client, app):
    # First login to get refresh token
    login_res = client.post("/api/v1/auth/login", json={
        "email": "nikhil.test@gridmitra.in",
        "password": "Password@123",
    })
    tokens = login_res.get_json()["data"]
    
    refresh_res = client.post("/api/v1/auth/refresh", json={
        "refresh_token": tokens["refresh_token"],
    })
    assert refresh_res.status_code == 200
    refresh_data = refresh_res.get_json()
    assert refresh_data["success"] is True
    assert "access_token" in refresh_data["data"]

def test_get_current_user_me(client, app):
    login_res = client.post("/api/v1/auth/login", json={
        "email": "nikhil.test@gridmitra.in",
        "password": "Password@123",
    })
    access_token = login_res.get_json()["data"]["access_token"]

    # Call /api/v1/auth/me
    headers = {"Authorization": f"Bearer {access_token}"}
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    me_data = me_res.get_json()
    assert me_data["success"] is True
    assert me_data["data"]["email"] == "nikhil.test@gridmitra.in"

def test_unauthorized_access(client, app):
    res = client.get("/api/v1/auth/me")
    assert res.status_code == 401
    data = res.get_json()
    assert data["success"] is False
