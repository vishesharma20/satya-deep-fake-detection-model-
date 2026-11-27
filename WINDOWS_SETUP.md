# Running Argus Core on Windows — Simplified Demo Mode

This guide gets the project running on a normal Windows laptop with **no GPU**
and **no Docker**, for a college major-project demo. It does NOT change the
overall architecture — the full Celery/MongoDB/Redis/MinIO/Docker system is
still there and still described correctly in the README/architecture
diagrams, which you can present in your report. What changed is a single
`ARGUS_DEMO_MODE=true` flag that swaps three infrastructure pieces for
in-process/in-memory equivalents that need nothing installed:

| Component | Normal mode | Demo mode |
|---|---|---|
| Database (MongoDB) | Real MongoDB server | `mongomock-motor` — in-memory, same async API |
| Task queue (Celery + Redis) | Redis broker + separate worker process | Celery "eager" mode — tasks run in-process, no broker |
| Object storage (MinIO) | MinIO server | Local disk folder (`data/local_storage/`) |
| Detectors | 9 SOTA models, GPU | `EXECUTION_MODE=lite` — CPU-only, legacy/lightweight detectors |

Everything else (FastAPI, the detection pipeline, fusion, XAI, PDF reports,
the Next.js frontend) runs exactly as designed. **Data resets every time you
restart the backend** (the DB is in-memory) — that's fine for a demo, but
don't rely on it for anything you need to keep.

## What was changed in the code (for your report / viva)

- `backend/storage/db.py` — swaps `motor`'s `AsyncIOMotorClient` for
  `mongomock_motor.AsyncMongoMockClient` when `ARGUS_DEMO_MODE=true`. Same
  interface, so nothing else needed to change.
- `backend/core/orchestrator.py` — sets Celery's built-in
  `task_always_eager=True` with a `memory://` broker when
  `ARGUS_DEMO_MODE=true`, so `.delay()` calls run synchronously in-process.
- `backend/storage/storage.py` — forces the existing local-disk fallback
  (already built into the code for when MinIO is down) instead of trying to
  reach a MinIO server first.
- `backend/api/deps.py` — the app's startup routine used to hard-fail if it
  couldn't reach Redis/MinIO; in demo mode it skips that check since nothing
  actually needs them anymore.
- New files: `.env.demo`, `backend/requirements-demo.txt` (trims a few
  packages that are build-fragile on Windows or unused/dev-only —
  `c2pa-python`, `lxt`, `alibi-detect`, `speechbrain`, `datasets`,
  `evaluate`, and lint tools; all were already optional/lazily-imported in
  the code, so nothing breaks).

## Prerequisites

- **Python 3.12** (the version available on this computer; Python 3.11 also works)
- **Node.js 18+** and npm
- **Git** (optional, only if you didn't already have the zip)

You do **not** need Docker, MongoDB, or Redis installed.

For the video demo, use a short clip (about 3–10 seconds) with a clearly
visible face. The CPU demo analyzes up to 16 frames sampled across the clip;
first-run analysis may take several minutes. FFmpeg and FFprobe must be
available on PATH (`ffmpeg -version` and `ffprobe -version`).

## 1. Backend setup

Open PowerShell in the extracted project folder:

```powershell
Set-Location D:\Desktop\deepfake\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install PyTorch CPU build FIRST (this avoids pip trying to pull
# multi-GB CUDA wheels for a GPU your laptop doesn't have):
pip install torch==2.3.1 torchvision==0.18.1 torchaudio==2.3.1 --index-url https://download.pytorch.org/whl/cpu

# Then the rest:
pip install -r requirements-demo.txt
```

Copy the demo environment file into place:

```powershell
if (-not (Test-Path .env)) { Copy-Item ..\.env.demo .env }
```

Run the backend:

```powershell
.\.venv\Scripts\python.exe -m uvicorn server:app --reload --host 127.0.0.1 --port 8000
```

Watch the terminal output. The first time you upload a file, the detectors
will download their model weights from Hugging Face automatically — that
needs real internet access and can take a few minutes depending on which
detectors are active. This is normal; it only happens once (weights get
cached).

If startup fails, use the first error in the backend terminal to identify
the missing package or service. In demo mode, Docker, MongoDB, Redis, and
MinIO are not required.

## 2. Frontend setup

New PowerShell window:

```powershell
Set-Location D:\Desktop\deepfake\frontend
npm ci
npm run dev
```

The project includes a frontend `.env` that points at the backend. If it is
missing, create `frontend/.env.local` with:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Open **http://localhost:3000**.

## 3. Verify it's alive

```powershell
curl http://localhost:8000/api/v1/health
```

You should get a JSON response back (in demo mode, Redis/MinIO checks will
report as "not applicable"/skipped rather than failing).

## Text screening

The browser's Analyze page accepts text directly. A terminal version is also
available from the backend folder:

```powershell
python -m text_detection.cli --text "This sample paragraph is deliberately longer than the minimum length so the detector has enough context to score the writing patterns in the provided text."
python -m text_detection.cli --file .\sample.txt
```

The first text analysis downloads the RoBERTa model once. Texts longer than
512 tokens are evaluated in overlapping windows and their scores are
combined, so the detector can consider the full submission. Samples under
100 tokens return `uncertain` rather than an AI/human leaning verdict. Scores
are raw model outputs, not calibrated probabilities. The output is a screening
signal and can be wrong; it should not be treated as proof of authorship.

For a scripts/tutorials benchmark, make a local CSV with `text,label` columns
and labels `ai` or `human`. From the project root, run:

```powershell
.\backend\.venv\Scripts\python.exe .\scripts\evaluate_text_detector.py .\scripts\your_samples.csv
```

Use a validation CSV to choose a threshold and keep a separate test CSV for
final metrics. Do not use the same examples for both steps. The template at
`scripts\text_detector_benchmark.csv.example` shows the required columns.

## Sizing your submission around what actually works

Given the CPU/laptop constraint, **Lite mode** (already set in `.env.demo`)
disables the heaviest SOTA media detectors. Text uses a separate RoBERTa
classifier. Present the detector results as experimental screening outputs;
measure accuracy on a held-out set before making performance claims.

## If you get stuck

Send me the exact terminal output (not a paraphrase) and I'll fix the
specific error — this codebase is big enough that trying to pre-guess every
failure mode isn't realistic; better to run it and fix what actually breaks.
