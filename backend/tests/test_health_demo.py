import asyncio
from unittest.mock import AsyncMock, patch

from api.health import run_health_check


def test_demo_health_does_not_require_redis_or_celery(monkeypatch):
    monkeypatch.setenv("ARGUS_DEMO_MODE", "true")
    db = object()
    storage = object()

    with (
        patch("api.health.check_database", new=AsyncMock(return_value={"status": "healthy"})),
        patch("api.health.check_storage", new=AsyncMock(return_value={"status": "healthy", "mode": "local_fallback"})),
        patch("api.health.check_models", new=AsyncMock(return_value={"status": "healthy", "loaded": 1})),
        patch("api.health.check_redis", new=AsyncMock(side_effect=AssertionError("Redis should not be checked in demo mode"))),
        patch("api.health.check_celery", new=AsyncMock(side_effect=AssertionError("Celery workers should not be checked in demo mode"))),
    ):
        result = asyncio.run(run_health_check(db, storage))

    assert result["status"] == "healthy"
    assert result["components"]["redis"]["status"] == "not_applicable"
    assert result["components"]["celery"]["status"] == "not_applicable"
    assert result["unhealthy_components"] is None
