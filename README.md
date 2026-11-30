# SATYA

## Multimodal AI Generated Content Detection and Digital Forensics System

**Live application:** Add the deployed application link here after deployment.

SATYA is an academic prototype for reviewing text, images and videos for signals associated with AI generated or manipulated content. Its current interface is branded Argus Core in some screens. SATYA is the project name used for the academic submission.

The application combines a web interface with a Python API and modality specific analysis paths. Audio may appear as an auxiliary signal during video analysis. Audio is not presented here as a separately validated primary detector.

Results are experimental screening signals. They can be wrong and must not be treated as proof of authorship, authenticity or manipulation. A person should review the original content and its context before drawing conclusions.

## Application Screenshots

### Text analysis

![Text input screen](docs/screenshots/text_input.png)

![Text screening result](docs/screenshots/text_result.png)

![Expanded text analysis](docs/screenshots/text_explanation.png)

### Image analysis

![Image upload options](docs/screenshots/image_upload_options.png)

![Image screening result](docs/screenshots/image_result.png)

![Image analysis details](docs/screenshots/image_analysis_details.png)

### Video analysis

![Video upload options](docs/screenshots/video_upload_options.png)

![Video screening result](docs/screenshots/video_result.png)

![Video analysis details](docs/screenshots/video_analysis_details.png)

### Application screens

![SATYA home screen](docs/screenshots/home_page.png)

![Analysis tool selection](docs/screenshots/tool_selection.png)

![Media upload screen](docs/screenshots/media_upload.png)

## What the Application Does

1. Accepts an English text passage or a supported image or video file.
2. Checks the submitted input and routes it to the configured analysis path.
3. Shows a screening result, scores, uncertainty and available findings.
4. Provides expanded explanation or a report when the active configuration supports it.
5. Returns an inconclusive result when the available evidence or configured model is insufficient.

## Current Evaluation Notes

The text detector uses a RoBERTa model fine tuned with HC3 data. Long passages are split into overlapping windows with a maximum of 512 tokens per window and a 64 token overlap. The returned class scores are raw model outputs and are not calibrated probabilities.

In a small pilot of 20 passages, with 10 AI generated examples and 10 human written Medium excerpts, the reported accuracy was 55 percent. The detector missed 6 of the 10 AI examples. This pilot is too small and narrow to establish dependable accuracy for scripts, tutorials or general writing.

The supplied image example returned an inconclusive result. The interface reported that no face crop was available to the face manipulation model. This does not determine whether the full image is authentic or AI generated.

The supplied video example returned an inconclusive result. The interface reported that a validated video level detector was not configured. Any displayed frame, temporal or auxiliary audio signals should therefore be treated as experimental.

## Technology

**Frontend:** Next.js, React, TypeScript

**Backend:** Python, FastAPI

**Machine learning:** PyTorch and Hugging Face Transformers

**Media processing:** OpenCV and FFmpeg

## Run Locally on Windows

For the local setup steps, see [Windows setup instructions](WINDOWS_SETUP.md). The simplified local demonstration can run without Docker, Redis, MongoDB or MinIO when configured for the local fallback mode.

The frontend and backend run as separate services. Start the backend in one terminal and the frontend in another, following the Windows setup guide. Check the backend health endpoint before trying an analysis. Some model weights may need to be downloaded on first use. Processing can take longer on a CPU.

## Deployment Plan

The source code belongs on GitHub. GitHub stores and versions the project; it does not by itself host this application.

The current frontend uses Next.js and the backend uses FastAPI. A possible deployment is to host the frontend on Vercel and the API on Render. Before sharing a live link, configure the frontend to use the deployed API address, configure allowed origins and required environment values, and confirm that the selected backend can install and run the model dependencies within its available memory and processing limits.

A successful local run does not guarantee that model loading or long image and video requests will work on a hosted plan. Test the deployed text, image and video paths separately before presenting the live link.

## Responsible Use

AI content detectors can misclassify both human written and AI generated material. Do not use SATYA as the only basis for grading, discipline, hiring or other important decisions. Keep the original file, review its source and context, and describe uncertain outputs as uncertain.

## Project Team

**Vishesh Sharma**  
Project Lead and AI/ML System Architect  
Enrollment number A25305223153

**Adarsh Dev Singh Pawar**  
Preprocessing and Model Implementation Engineer  
Enrollment number A25305223149

**Pratham Gupta**  
Frontend, Backend and Visualization Engineer  
Enrollment number A25305223162

**Project guide:** Prof.(Dr.) Ridhima Khokhar, Professor, ASET, AUP

## Further Documentation

See the project files for architecture notes, Windows setup instructions, validation notes and the major project report.
