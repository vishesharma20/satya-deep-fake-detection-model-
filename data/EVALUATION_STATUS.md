Argus modality evaluation status

Purpose
This note records what the current local project can support. A model score is not proof of authorship or authenticity.

Text
- Model: ahm1129/roberta-hc3-detector.
- The 20-sample Medium-style pilot scored 55% accuracy (4/10 AI recall).
- A separate 20-sample pilot scored 95%; the gap shows source/style sensitivity.
- The UI therefore displays only an experimental AI-leaning or human-leaning signal and marks the result inconclusive. The score bars remain model scores, not calibrated probabilities.
- Evaluation details: data/text_eval/EVALUATION_REPORT.md.

Image
- The installed ViT checkpoint documents class 0 as Realism and class 1 as Deepfake. ImageAnalyzer now uses the matching two-class softmax probability instead of an unvalidated hand-tuned logit formula.
- The model is intended for face-manipulation screening. If no face crop is available, the result is marked out of scope and its confidence is reduced so the final screen is inconclusive.
- The project currently has no labeled, source-balanced image evaluation set. test.png is unlabeled and must not be used to claim accuracy.

Video
- No fine-tuned video-level deepfake classifier is configured. The active project settings disable the optional detector ensemble; the temporal analyzer returns a neutral model score and relies on unvalidated motion/color heuristics.
- Video confidence is therefore kept low so the app routes the result to an inconclusive screen instead of presenting a confident authentic/fake verdict.
- data/video_eval contains one real and one fake SDFVD sample for a smoke demonstration only. Two clips cannot establish accuracy.

Checks run after the score-quality changes
- Backend regression checks: 6 passed.
- Frontend TypeScript check: passed.

What is needed for accuracy claims
Create separate, balanced train/validation/test sets for each modality and target domain, with ground-truth labels and source provenance. Keep identities, source videos, authors, topics, and generators separated across splits. Tune only on the validation split and report the untouched test split. Do not claim accuracy from the current small pilots.
