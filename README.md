# Warehouse Management System (WMS)

A full-stack Warehouse Management System built with **React + TypeScript** (UI) and **Django REST Framework** (API). It models a 5×5 automated warehouse floor (`A1` transfer point + 24 storage locations `A2–E5`), role-based access control (Admin, Auditor, Technician), pallet loading/unloading, shuttle telemetry, and a 7-day occupancy dashboard.

## Repositories & Hosted Services

- **UI Repository:** `https://github.com/<your-username>/wms-ui`
- **API Repository:** `https://github.com/<your-username>/wms-api` (see [API Setup README](https://github.com/<your-username>/wms-api/blob/main/README.md))
- **Hosted UI / Login URL:** `https://<your-app>.vercel.app`
- **Hosted API URL:** `https://<your-api>.onrender.com`
- **Documentation:** [DESIGN.md](./DESIGN.md) | [AI_USAGE.md](./AI_USAGE.md)

## Supported Runtimes

- **Node.js:** 20.x or 22.x (LTS)
- **Python:** 3.11 or 3.12 (for the backend API repository)

## Local Setup & Execution

### 1. Start the Backend API (`wms-api`)

```bash
cd wms-api
python -m venv .venv
# Windows: .venv\Scripts\activate  |  Mac/Linux: source .venv/bin/activate

pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

### 2. Start the Frontend UI (`wms-ui`)

```bash
cd wms-ui
npm install
npm start
```

The development server honors `HOST` and `PORT` (defaults to `http://127.0.0.1:5173`) and reads `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL`, or `API_BASE_URL` (defaults to `http://127.0.0.1:8000`).

## Environment Variables

See `.env.example` in both repositories for placeholder templates. Never commit real passwords or secrets.

| Variable | Repository | Purpose |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL` / `API_BASE_URL` | UI | Base URL of the Django API |
| `HOST`, `PORT` | UI | Dev server bind host and port |
| `UI_BASE_URL` / `BASE_URL` | UI (Tests) | Target UI URL for Playwright |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | UI (Tests) | Output path for the Playwright JSON report |
| `SQLITE_PATH` | API | Local SQLite database file path |
| `DATABASE_URL` | API (Hosted) | PostgreSQL connection string in production |
| `EVAL_ADMIN_USERNAME` / `EVAL_ADMIN_PASSWORD` | Both | Demo Admin credentials for seeding & tests |
| `EVAL_AUDITOR_USERNAME` / `EVAL_AUDITOR_PASSWORD` | Both | Demo Auditor credentials for seeding & tests |
| `EVAL_TECHNICIAN_USERNAME` / `EVAL_TECHNICIAN_PASSWORD` | Both | Demo Technician credentials for seeding & tests |

## Demo Accounts

Hosted demo usernames (passwords are submitted separately in the form and never committed to source control):

- **Admin:** `demo_admin`
- **Auditor:** `demo_auditor`
- **Technician:** `demo_technician`

## Playwright End-to-End Tests

With both the API and UI servers running locally and all six `EVAL_*` environment variables exported:

```bash
npx playwright install chromium
npm test
```

**Latest Local Results:** `3 passed` (Chromium, 1 worker, ~59s total):

1. Technician login, RBAC tab hiding, pallet Load → `OCCUPIED` verification → Unload → `FREE` cleanup, and Shuttle Status check.
2. Auditor login, read-only map verification (no Load/Admin controls), and Auditor Dashboard KPIs + 7-day chart rendering.
3. Admin login, full navigation visibility, and User Administration table listing demo accounts.

## Known Limitations

- **Hosted Cold Start:** The API is hosted on Render's free tier, which sleeps after inactivity and may take ~30–50 seconds to respond on the first request.
- **Polling Sync:** Cross-session map updates use 3-second HTTP polling rather than WebSockets, which satisfies the 5-second sync requirement under normal network conditions.
- **Test Coverage Gaps:** Automated Playwright tests cover core role workflows and load/unload happy paths; destructive admin user creation/deletion and negative API validation edge cases were verified manually.