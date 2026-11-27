import asyncio
import importlib

import pytest
from fastapi import HTTPException
from starlette.datastructures import FormData

from api.deps import get_current_user
from config import config


class StubRequest:
    def __init__(self, body, content_type="application/json"):
        self.headers = {"content-type": content_type}
        self.body = body

    async def json(self):
        return self.body

    async def form(self):
        return FormData(self.body.items())


def test_text_endpoint_returns_model_scores_for_json(monkeypatch):
    api_router = importlib.import_module("api.router")
    monkeypatch.setattr(api_router, "_analyze_text_in_worker", lambda _text: {
        "model": "ahm1129/roberta-hc3-detector",
        "ai_probability": 0.8,
        "human_probability": 0.2,
        "verdict": "ai_generated",
        "confidence": 0.8,
    })

    response = asyncio.run(api_router.analyze_text(
        StubRequest({"text": "This is a sample passage that is long enough to test the text authorship endpoint."}),
        _user={"user_id": "test-user"},
        _rate_limited=None,
    ))

    assert response["status"] == "completed"
    assert response["verdict"] == "ai_generated"
    assert response["ai_probability"] == 0.8


def test_text_endpoint_accepts_form_and_rejects_short_text(monkeypatch):
    api_router = importlib.import_module("api.router")
    monkeypatch.setattr(api_router, "_analyze_text_in_worker", lambda _text: {
        "model": "ahm1129/roberta-hc3-detector",
        "ai_probability": 0.2,
        "human_probability": 0.8,
        "verdict": "human_written",
        "confidence": 0.8,
    })

    valid = asyncio.run(api_router.analyze_text(
        StubRequest(
            {"text": "A long enough form sample for checking form submissions through the text screen."},
            content_type="application/x-www-form-urlencoded",
        ),
        _user={"user_id": "test-user"},
        _rate_limited=None,
    ))

    assert valid["verdict"] == "human_written"
    with pytest.raises(HTTPException) as exc:
        asyncio.run(api_router.analyze_text(
            StubRequest({"text": "Too short"}),
            _user={"user_id": "test-user"},
            _rate_limited=None,
        ))
    assert exc.value.status_code == 422


def test_text_endpoint_is_registered_with_required_authentication():
    api_router = importlib.import_module("api.router")
    route = next(route for route in api_router.router.routes if route.path == "/api/v1/analyze/text")

    assert any(dependency.call is get_current_user for dependency in route.dependant.dependencies)
    with pytest.raises(HTTPException) as exc:
        asyncio.run(get_current_user(None, config))
    assert exc.value.status_code == 401
