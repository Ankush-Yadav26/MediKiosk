# MediKiosk

MediKiosk is an AI-assisted pre-consultation kiosk. Patients create a MediKiosk ID, complete their profile and medical history, record or type current symptoms, upload medical records, and receive a structured summary for their doctor.

> Prototype notice: This application is for demonstration only and is not a medical diagnostic tool.

## Features

- Patient homepage with login, signup, guest, and demo flows
- MediKiosk ID generation during registration
- Patient profile with name, age, gender, address, contact number, and optional ABHA ID
- Medical history with selectable disease, allergy, and family-history options
- Repeatable Health Journey entries with an optional report for each event
- Voice symptom capture using the browser microphone
- Hindi and English consultation flow
- AI-generated adaptive history questions and clinical summary
- Medical report upload with image/PDF extraction support
- Doctor dashboard with patient details and summary review
- Groq-powered adaptive questions, summaries, and voice transcription

## Project Structure

```text
client/   React + Vite frontend
server/   Express + MongoDB backend
images/   Project image assets
```

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB, local or MongoDB Atlas
- Groq API key for adaptive questions, summaries, and transcription
- Optional LiveKit credentials for LiveKit features

## Quick Start

1. Clone the repository and enter the project folder:
   ```powershell
   git clone https://github.com/Ankush-Yadav26/MediKiosk.git
   cd MediKiosk
   ```
2. Install dependencies and create your local environment file:
   ```powershell
   npm run install:all
   Copy-Item .env.example .env
   ```
3. In `.env`, set `MONGODB_URI` and `GROQ_API_KEY`. Start MongoDB.
4. Start the app with `npm run dev`, then open `http://localhost:5173`.
5. Sign up or continue as a guest/demo patient, accept consent, enter symptoms, answer follow-up questions, and review the summary. Allow microphone access for voice input.

## Installation

Install all dependencies from the project root:

```powershell
npm run install:all
```

Or install each package separately:

```powershell
npm install
npm install --prefix server
npm install --prefix client
```

## Environment Setup

Copy `.env.example` to `.env` in the project root and update the values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medikiosk
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
GROQ_DOCUMENT_MODEL=qwen/qwen3.8-27b
GROQ_TRANSCRIPTION_MODEL=whisper-large-v3-turbo
CLIENT_URL=http://localhost:5173
```

Never commit `.env` or expose API keys, database credentials, or LiveKit secrets in source control. Rotate any credentials that have been exposed.

## Run The Application

Start the backend and frontend together in development mode:

```powershell
npm run dev
```

The frontend runs at `http://localhost:5173` and the API runs at `http://localhost:5000`.

Run them separately when needed:

```powershell
npm run dev --prefix server
npm run dev --prefix client
```

For a production frontend build:

```powershell
npm run build --prefix client
npm run preview --prefix client
```

## Patient Flow

1. Open the homepage.
2. Create a MediKiosk ID or sign in.
3. Review and edit the patient profile from the dashboard.
4. Accept data consent.
5. Share current symptoms by voice, quick options, or text.
6. Answer adaptive history questions.
7. Upload medical records, or skip document upload.
8. Review the generated summary on the final page.

The profile and saved medical history are reused for future summaries. Current consultation symptoms are collected separately.

## API Areas

The backend exposes these route groups under `/api`:

- `/auth` - signup and login
- `/patients` - patient creation, lookup, and profile updates
- `/consent` - record patient consent
- `/history` - consultation history sessions
- `/ai` - history extraction, questions, summaries, and transcription
- `/documents` - report upload and processing
- `/doctor` - doctor dashboard and summary review
- `/livekit` - LiveKit token and room functionality

## AI Behavior

The server uses Groq for all AI requests. Set a valid `GROQ_API_KEY` in the root `.env` file before starting the server. Groq errors are returned to the client instead of being hidden by a sample/mock response.

Groq uses its OpenAI-compatible API for text/image input and Whisper audio transcription. The `openai` Node package is used only as an API-compatible client; requests go to Groq. The default models are:

```text
openai/gpt-oss-120b for text generation
qwen/qwen3.8-27b for uploaded image extraction
whisper-large-v3-turbo for audio transcription
```


## Validation Commands

```powershell
npm run build --prefix client
node --check server/src/app.js
```

## Security and Prototype Limitations

- This prototype is not ready for production or real patient data.
- Patient authentication is incomplete: `/api/history`, `/api/documents`, `/api/consent`, and `/api/ai` do not enforce patient authentication or resource ownership. Doctor routes require a token, but this is not a complete production authorization system.
- Files in `server/uploads/` are served through the unauthenticated `/uploads` path. `.gitignore` excludes this directory from new commits, but does not secure files served by the running server or remove files from existing clones.
- The server has development fallback values for `JWT_SECRET` and doctor credentials. Set strong, unique environment values and remove insecure defaults before deployment.
- Complete security, privacy, consent, and clinical reviews before any real patient use.
# MediKiosk
