# Backend integration blockers / notes

No backend code was changed.

## Needed configuration (no code change)

- Set frontend API URL in `frontend/.env.local`:
  - `NEXT_PUBLIC_API_URL=http://localhost:8000`
- Make sure backend CORS allows the frontend origin. Current default is `http://localhost:3000` (`backend/.env` / `backend/app/core/config.py` default). If the frontend runs on a different origin (for example `http://127.0.0.1:3000`), add it to `CORS_ORIGINS` as a comma-separated list.
- Start backend with a valid MongoDB connection (`MONGODB_URI`, `MONGODB_DB` in `backend/.env`).

## Product mismatch handled in frontend

- The backend has no domain/custom-domain feature. Domain selection was removed from the frontend; short links use the backend redirect URL (`{API_BASE_URL}/r/{slug}`).

## API assumptions used by frontend

- Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (Bearer token).
- Links: `POST /links`, `GET /links`, `PATCH /links/{id}`, `DELETE /links/{id}`.
- Analytics: `GET /analytics/summary`, `GET /analytics/overview`, `GET /analytics/clicks`, `GET /analytics/top-links`, `GET /analytics/countries`.
- Anonymous ownership uses `anon_id` (stored in browser local storage and sent to backend).
- Redirect URL used for copying/opening short links: `GET /r/{slug}`.
