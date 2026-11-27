"""Regression checks for model score direction and unsupported video confidence."""

import numpy as np
import pytest

from analyzers.image import _fake_probability_from_logits
from analyzers.video_analyzer import VideoAnalyzer
from core.fusion import MultiModalFusion
from core.scorer import ScoringConfig, TrustScorer
from core.explain import ExplainabilityEngine
from schemas.schemas import SpatialResult, TemporalResult, VideoResult
from schemas.schemas import ContentType, Modality, ModalityResult, Verdict


def test_image_logits_use_the_model_softmax_probability():
    # The checkpoint labels index 0 as Realism and index 1 as Deepfake.
    logits = np.array([-0.3264053, 0.3027817], dtype=np.float32)
    expected = 1.0 / (1.0 + np.exp(-(logits[1] - logits[0])))
    assert _fake_probability_from_logits(logits) == pytest.approx(expected)
    assert _fake_probability_from_logits(logits) > 0.5


def test_image_probability_direction_and_neutral_case():
    assert _fake_probability_from_logits([2.0, 1.0]) < 0.5
    assert _fake_probability_from_logits([1.0, 2.0]) > 0.5
    assert _fake_probability_from_logits([1.0, 1.0]) == pytest.approx(0.5)
    assert _fake_probability_from_logits([float("nan"), 1.0]) == pytest.approx(0.5)


def test_video_without_a_trained_video_head_stays_low_confidence():
    result = VideoResult(
        spatial=SpatialResult(score=0.9, per_frame_scores=[0.9] * 60),
        temporal=TemporalResult(consistency_score=0.1),
        aggregate_score=0.9,
        frames_analyzed=60,
        face_detected=True,
    )
    assert VideoAnalyzer._compute_overall_confidence(None, result) == pytest.approx(0.1)


def test_low_confidence_video_cannot_produce_a_decisive_verdict():
    modality_result = ModalityResult(
        modality=Modality.VIDEO,
        score=0.9,
        confidence=0.1,
        details={},
    )
    aggregated = MultiModalFusion().aggregate(
        [modality_result], ContentType.VIDEO_NO_SPEECH
    )
    _, verdict = TrustScorer(
        scoring_config=ScoringConfig(use_platt_calibration=False)
    ).compute(aggregated, ContentType.VIDEO_NO_SPEECH)
    assert verdict == Verdict.UNCERTAIN


def test_low_confidence_video_finding_does_not_claim_no_manipulation():
    finding = ExplainabilityEngine._generate_modality_finding(
        None,
        ModalityResult(
            modality=Modality.VIDEO,
            score=0.1,
            confidence=0.1,
            details={},
        ),
    )
    assert finding is not None
    assert "Inconclusive" in finding
    assert "No significant manipulation" not in finding


def test_full_image_without_face_is_not_called_authentic_or_fake():
    finding = ExplainabilityEngine._generate_modality_finding(
        None,
        ModalityResult(
            modality=Modality.IMAGE,
            score=0.1,
            confidence=0.1,
            details={"scope_notice": "no face crop"},
        ),
    )
    assert finding is not None
    assert "Inconclusive" in finding
    assert "AI-generated or authentic" in finding
