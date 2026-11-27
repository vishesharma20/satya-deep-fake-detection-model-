TEXT DETECTOR PILOT EVALUATION

Purpose
This report records a small local check of the text detector. It is evidence about these pilot samples only, not a claim of general accuracy.

Model and evaluation setup
Model: ahm1129/roberta-hc3-detector
Decision threshold: 0.50 (the detector's default argmax decision)
Evaluation script: scripts/evaluate_text_detector.py

Results

Dataset: data/text_eval/validation.csv
Samples: 20 (10 labeled AI, 10 labeled human)
Accuracy: 55.0%
AI precision: 57.1%
AI recall: 40.0%
Human specificity: 70.0%
AI F1: 47.1%
Confusion counts: TP 4, FP 3, TN 7, FN 6

Dataset: data/text_eval/validation_previous.csv
Samples: 20 (10 labeled AI, 10 labeled human)
Accuracy: 95.0%
AI precision: 100.0%
AI recall: 90.0%
Human specificity: 100.0%
AI F1: 94.7%
Confusion counts: TP 9, FP 0, TN 10, FN 1

Interpretation
The same model and threshold scored very differently on the two pilot sets. This is a warning that results depend strongly on the sample set and writing style. Forty curated samples are too few to establish dependable real-world accuracy. Do not describe the detector as proof of authorship or claim that it is accurate for all scripts, tutorials, or articles. Keep the UI's uncertainty notice visible.

Dataset notes
validation.csv is the small Medium-style pilot. The project notes identify its human texts as user-provided Medium excerpts and the AI texts as generated examples. validation_previous.csv is a separate project-curated pilot set; consult each row's origin field for provenance. These are pilot evaluations, not a large independent benchmark. No threshold was tuned on these results.

Recommended next evaluation
Build a source-balanced set of at least 100 human and 100 AI samples for the intended domain (scripts and tutorials), using several authors and AI generators. Split by source, topic, and generator before evaluation so near-duplicate or same-source texts do not appear in both tuning and final test sets. Choose any threshold using validation data only, then report one final test result once. Keep false positives and false negatives visible in the report.
