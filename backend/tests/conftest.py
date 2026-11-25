import pytest
from backend.app import create_app
from backend.app.extensions import db
from backend.app.seed.demo_data import seed_demo_data

@pytest.fixture(scope="session")
def app():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def seeded_app(app):
    with app.app_context():
        seed_demo_data(app)
        yield app
