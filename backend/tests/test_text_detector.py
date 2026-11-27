from types import SimpleNamespace

import torch

from text_detection.detector import TextDetector


class FakeTokenizer:
    def __call__(self, _text, **_kwargs):
        return {
            "input_ids": torch.tensor([[1, 2, 3]]),
            "attention_mask": torch.tensor([[1, 1, 1]]),
        }

    def num_special_tokens_to_add(self, pair=False):
        return 2


class FakeModel:
    def __init__(self, labels):
        self.config = SimpleNamespace(id2label=labels)

    def __call__(self, **_inputs):
        return SimpleNamespace(logits=torch.tensor([[0.1, 2.4]]))


def test_classifier_uses_model_label_metadata_for_ai_score():
    detector = TextDetector.__new__(TextDetector)
    detector.device = torch.device("cpu")
    detector.max_length = 512
    detector.window_overlap = 64
    detector.tokenizer = FakeTokenizer()
    detector.model = FakeModel({0: "Human", 1: "AI-generated"})

    result = detector.analyze("This is a sufficiently long sample passage used by the test.")

    assert result["verdict"] == "ai_generated"
    assert result["ai_probability"] > result["human_probability"]


def test_classifier_falls_back_for_generic_transformers_label_names():
    detector = TextDetector.__new__(TextDetector)
    detector.model = FakeModel({0: "LABEL_0", 1: "LABEL_1"})

    assert detector._class_indices() == (1, 0)
