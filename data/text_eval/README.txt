TEXT DETECTOR DATASET

Fill train.csv, validation.csv, and test.csv with script/tutorial examples whose origin is known.
Each file has columns: text,label
Allowed labels: ai or human
Each text must be at least 80 characters. Keep the AI label even when you personally edited AI-generated text; edited examples are important for measuring misses.

Use train.csv for any future fine-tuning, validation.csv for model or threshold choices, and test.csv only for the final unbiased check. Do not copy the same script or near-duplicate text between files. Try to cover matching topics and lengths in both classes. Keep private or copyrighted material out unless you have permission to use it.

To evaluate one split from a PowerShell terminal at the project root, run:
.\backend\.venv\Scripts\python.exe .\scripts\evaluate_text_detector.py .\data\text_eval\validation.csv
.\backend\.venv\Scripts\python.exe .\scripts\evaluate_text_detector.py .\data\text_eval\test.csv

The test report is meaningful only after the CSV contains labeled examples. Start with at least 20 AI and 20 human examples per split for exploratory results; use more for stronger conclusions.
