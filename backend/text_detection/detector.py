import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from pathlib import Path
from threading import Lock

from config import config


class TextDetector:
    """Pretrained AI-vs-human text detector using the HC3 RoBERTa model."""

    MODEL_NAME = "ahm1129/roberta-hc3-detector"
    TOKENIZER_NAME = "roberta-base"

    def __init__(self):
        self.device = torch.device("cpu")
        self.max_length = 512
        self.window_overlap = 64
        self.cache_dir = str(Path(config.model_cache_dir) / "hf_cache")
        Path(self.cache_dir).mkdir(parents=True, exist_ok=True)

        print("Loading text detector...")
        self.tokenizer = AutoTokenizer.from_pretrained(
            self.TOKENIZER_NAME,
            cache_dir=self.cache_dir,
        )
        self.model = AutoModelForSequenceClassification.from_pretrained(
            self.MODEL_NAME,
            cache_dir=self.cache_dir,
        )

        self.model.to(self.device)
        self.model.eval()

        print("Text detector loaded successfully.")

    def analyze(self, text: str) -> dict:
        """Analyze text and return AI/human probabilities."""

        if not text or not text.strip():
            raise ValueError("Text cannot be empty.")

        inputs = self.tokenizer(
            text,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=self.max_length,
            return_overflowing_tokens=True,
            stride=self.window_overlap,
        )

        model_inputs = {
            key: value.to(self.device)
            for key, value in inputs.items()
            if key in {"input_ids", "attention_mask", "token_type_ids"}
        }

        special_tokens = self.tokenizer.num_special_tokens_to_add(pair=False)
        token_counts = (
            inputs["attention_mask"].sum(dim=1) - special_tokens
        ).clamp(min=1)
        if token_counts.numel() > 1:
            token_counts[1:] = (token_counts[1:] - self.window_overlap).clamp(min=1)

        with torch.no_grad():
            outputs = self.model(**model_inputs)
            window_probabilities = torch.softmax(outputs.logits, dim=-1)

        weights = token_counts.to(dtype=window_probabilities.dtype)
        probabilities = (
            window_probabilities * weights.unsqueeze(1)
        ).sum(dim=0) / weights.sum()

        ai_index, human_index = self._class_indices()
        ai_probability = float(probabilities[ai_index])
        human_probability = float(probabilities[human_index])

        if ai_probability >= human_probability:
            verdict = "ai_generated"
        else:
            verdict = "human_written"

        confidence = max(ai_probability, human_probability)

        return {
            "model": self.MODEL_NAME,
            "ai_probability": ai_probability,
            "human_probability": human_probability,
            "verdict": verdict,
            "confidence": confidence,
            "chunks_analyzed": int(token_counts.numel()),
            "tokens_analyzed": int(token_counts.sum().item()),
        }

    def _class_indices(self) -> tuple[int, int]:
        """Use the model's label metadata instead of assuming class order."""
        id2label = getattr(self.model.config, "id2label", {}) or {}
        labels = {
            int(index): str(label).strip().lower()
            for index, label in id2label.items()
        }
        ai_terms = ("ai", "artificial", "generated", "chatgpt", "fake", "machine")
        human_terms = ("human", "real", "written by a person")

        ai_index = next(
            (index for index, label in labels.items() if any(term in label for term in ai_terms)),
            None,
        )
        human_index = next(
            (index for index, label in labels.items() if any(term in label for term in human_terms)),
            None,
        )

        # The checkpoint was trained as a binary classifier where label 1 is
        # the generated class; keep that documented fallback for generic
        # LABEL_0 / LABEL_1 metadata.
        if ai_index is None and len(labels) >= 2:
            ai_index = 1
        if human_index is None and len(labels) >= 2:
            human_index = 1 - (ai_index if ai_index is not None else 1)
        if ai_index is None or human_index is None:
            raise ValueError(f"Could not identify AI and human labels in model config: {labels}")
        return ai_index, human_index


_text_detector: TextDetector | None = None
_text_detector_lock = Lock()


def get_text_detector() -> TextDetector:
    """Return a single lazily loaded text model for this backend process."""
    global _text_detector
    if _text_detector is None:
        with _text_detector_lock:
            if _text_detector is None:
                _text_detector = TextDetector()
    return _text_detector
