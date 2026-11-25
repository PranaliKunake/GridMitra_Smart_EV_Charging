from datetime import datetime, timezone
import pytest
from backend.app.algorithms.prediction_algorithm import predict_ev_demand
from backend.app.services.prediction_service import PredictionService

def test_prediction_algorithm():
    now = datetime.now(timezone.utc)
    res = predict_ev_demand(
        historical_hourly_loads=[],
        registered_evs_count=5,
        configured_capacity=65.0,
        active_requests_count=2,
        solar_enabled=False,
        now=now,
    )
    assert len(res["forecast_24h"]) == 24
    assert res["peak_demand_kw"] > 0
    assert len(res["recommendations"]) >= 1
    assert res["forecast_24h"][0]["metric_type"] == "Predicted"

def test_prediction_service(seeded_app):
    with seeded_app.app_context():
        forecast = PredictionService.get_demand_forecast(1)
        assert len(forecast["forecast_24h"]) == 24
        assert "peak_hour" in forecast
