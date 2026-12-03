import os
from backend.app import create_app
from backend.app.extensions import db
from backend.app.seed.demo_data import seed_demo_data

app = create_app(os.getenv("FLASK_ENV", "default"))

with app.app_context():
    db.create_all()
    seed_demo_data(app)

@app.cli.command("init-db")
def init_db():
    """Create all database tables."""
    with app.app_context():
        db.create_all()
        seed_demo_data(app)
        print("Database tables created successfully.")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)