"""Run the text authorship screen from a terminal."""

import argparse
import json
import sys
from pathlib import Path

from text_detection.detector import TextDetector, get_text_detector


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Screen a text sample for patterns associated with AI-generated writing."
    )
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--text", help="Text sample to analyze")
    source.add_argument("--file", type=Path, help="UTF-8 text file to analyze")
    args = parser.parse_args()

    try:
        text = args.text if args.text is not None else args.file.read_text(encoding="utf-8")
    except OSError as exc:
        print(f"Could not read input file: {exc}", file=sys.stderr)
        return 2

    text = text.strip()
    if len(text) < 80:
        print("Please provide at least 80 characters of text.", file=sys.stderr)
        return 2

    try:
        result = get_text_detector().analyze(text)
    except Exception as exc:
        print(f"Text analysis failed: {exc}", file=sys.stderr)
        return 1

    print(json.dumps({
        "model": TextDetector.MODEL_NAME,
        "characters_analyzed": len(text),
        **result,
        "disclaimer": (
            "This is a screening signal, not proof of authorship. "
            "The model analyzes at most 512 tokens."
        ),
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
