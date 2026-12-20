# URL Shortener Backend (FastAPI + MongoDB)

## Setup
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` with your MongoDB URI and JWT secret.

## Run
```powershell
cd backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

API docs: `http://localhost:8000/docs`

## Auth
- `POST /auth/register` `{ email, password, name?, anon_id? }` -> `{ access_token }`
- `POST /auth/login` `{ email, password, anon_id? }` -> `{ access_token }`
- `GET /auth/me` (Bearer token)

When `anon_id` is provided on register/login, anonymous links created with that id are transferred to the user.

## Links
- `POST /links` `{ url, custom_slug?, title?, tags?, expiry?, click_limit?, anon_id? }`
  - auth optional; anonymous create returns/uses `anon_id`
- `GET /links?q=&status=all|active|paused|expired&sort=newest|oldest|clicks|az&page=1&page_size=10&anon_id=`
- `GET /links/{id}?anon_id=`
- `PATCH /links/{id}?anon_id=` `{ title?, tags?, expiry?, click_limit?, status? }`
- `DELETE /links/{id}?anon_id=`

Ownership: authenticated users access their own links; anonymous users must pass `anon_id`.

## Redirect + tracking
- `GET /r/{slug}` -> 307 redirect to original URL and records a click (enforces active/expiry/click limit).

## Analytics
- `GET /analytics/summary?anon_id=`
- `GET /analytics/overview?anon_id=`
- `GET /analytics/clicks?days=30&anon_id=`
- `GET /analytics/top-links?limit=5&anon_id=`
- `GET /analytics/countries?limit=10&anon_id=`

## Notes
- MongoDB collections: `users`, `links`, `clicks` (indexes created on startup).
- No domain/custom-domain features included.
