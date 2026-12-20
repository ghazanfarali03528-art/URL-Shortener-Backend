# snip (URL Shortener) — Demo Project

A full-stack URL shortener demo built for **skills showcase and study purposes only** (not a production/commercial service).

## What’s inside
- `frontend/` — Next.js (App Router) + Tailwind + shadcn/ui dashboard and landing page
- `backend/` — FastAPI + MongoDB (JWT auth, links, analytics, redirect)

## Features
- Shorten long URLs (anonymous create supported; sign-in to manage)
- Custom short name, edit/pause/delete links
- Click analytics (overview, time series, top links, countries, per-link view)
- QR code preview/download/share
- Demo pricing set to $00 + Privacy/Terms pages
- Basic abuse protection (rate limits, quotas, input limits)

## Run locally

### 1) Backend (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env` (or set env vars):
```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=URL_SHORTENER
JWT_SECRET_KEY=change-me
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Start:
```bash
uvicorn app.main:app --reload --port 8000
```

### 2) Frontend (Next.js)
```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start:
```bash
npm run dev
```

Open http://localhost:3000

## Notes
- This is a demo/study project. Do not use it for sensitive data.
- See `blocker.md` for integration notes. No secrets should be committed (`.env` is ignored).