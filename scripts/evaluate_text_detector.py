"""Evaluate the text detector on a locally labeled CSV (text,label)."""

import argparse
import csv
import os
import sys
from pathlib import Path

INVOCATION_DIR = Path.cwd()
BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
sys.path.insert(0, str(BACKEND_DIR))
os.chdir(BACKEND_DIR)

from text_detection.detector import get_text_detector


AI_LABELS = {"ai", "ai_generated", "generated"}
HUMAN_LABELS = {"human", "human_written"}


def main() -> int:
    parser = argparse.ArgumentParser(
        description=(
            "Evaluate the text detector locally on labeled samples. "
            "Use separate validation and test CSVs."
        )
    )
    parser.add_argument("csv_file", type=Path, help="CSV with text,label columns")
    parser.add_argument(
        "--threshold",
        type=float,
        default=0.5,
        help="AI score cutoff used to report a positive prediction (default: 0.5)",
    )
    args = parser.parse_args()
    csv_path = args.csv_file if args.csv_file.is_absolute() else INVOCATION_DIR / args.csv_file

    if not 0.0 <= args.threshold <= 1.0:
        parser.error("--threshold must be between 0 and 1")

    try:
        with csv_path.open("r", encoding="utf-8-sig", newline="") as stream:
            rows = list(csv.DictReader(stream))
    except OSError as exc:
        print(f"Could not read CSV: {exc}", file=sys.stderr)
        return 2

    if not rows or not {"text", "label"}.issubset(rows[0]):
        print("CSV must have a header with 'text' and 'label' columns.", file=sys.stderr)
        return 2

    detector = get_text_detector()
    tp = fp = tn = fn = 0
    for row_number, row in enumerate(rows, start=2):
        text = (row.get("text") or "").strip()
        label = (row.get("label") or "").strip().lower()
        if len(text) < 80:
            print(f"Row {row_number}: text must contain at least 80 characters.", file=sys.stderr)
            return 2
        if label in AI_LABELS:
            expected_ai = True
        elif label in HUMAN_LABELS:
            expected_ai = False
        else:
            print(
                f"Row {row_number}: label must be ai or human, got {label!r}.",
                file=sys.stderr,
            )
            return 2

        result = detector.analyze(text)
        predicted_ai = result["ai_probability"] >= args.threshold
        if expected_ai and predicted_ai:
            tp += 1
        elif expected_ai:
            fn += 1
        elif predicted_ai:
            fp += 1
        else:
            tn += 1

    total = tp + fp + tn + fn
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    specificity = tn / (tn + fp) if tn + fp else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    accuracy = (tp + tn) / total

    print(f"Samples: {total}")
    print(f"AI score threshold: {args.threshold:.2f}")
    print(f"Accuracy: {accuracy:.3f}")
    print(f"AI precision: {precision:.3f}")
    print(f"AI recall: {recall:.3f}")
    print(f"Human specificity: {specificity:.3f}")
    print(f"AI F1: {f1:.3f}")
    print(f"Confusion counts: TP={tp} FP={fp} TN={tn} FN={fn}")
    print(
        "These metrics describe only this CSV. Choose thresholds on a validation set, "
        "then report final metrics on a separate, untouched test set."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
