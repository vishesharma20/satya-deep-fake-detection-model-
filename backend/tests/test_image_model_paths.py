from pathlib import Path

from analyzers import image
from config import config


def test_image_model_path_uses_configured_absolute_cache(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "model_cache_dir", str(tmp_path))

    assert image._model_cache_path("weights.onnx") == tmp_path / "weights.onnx"


def test_image_model_path_anchors_relative_cache_to_backend(monkeypatch):
    monkeypatch.setattr(config, "model_cache_dir", "../local-models")
    backend_dir = Path(image.__file__).resolve().parents[1]

    assert image._model_cache_path("weights.onnx") == (
        backend_dir / "../local-models" / "weights.onnx"
    ).resolve()
