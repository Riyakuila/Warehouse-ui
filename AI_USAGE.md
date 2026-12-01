# AI Usage & Verification Summary

## Tools & Resources Used

- **AI Assistants:** Gemini and ChatGPT (used as pair-programming helpers for syntax guidance, boilerplate acceleration, and debugging).
- **Reference Resources:** Google Search and official documentation for Django REST Framework, React, Vite, Tailwind CSS, and Playwright.

## How I Used AI in My Workflow

I designed the overall architecture, database schema, role-based access rules, and UI workflows myself, using AI assistants and official documentation as support tools along the way:

- **Backend (Django & DRF):** Since Python/Django syntax was less familiar than my primary JavaScript/TypeScript stack, I used Gemini, ChatGPT, and the DRF documentation to translate my planned models, RBAC permissions, and atomic load/unload logic into idiomatic Django code, including the idempotent `seed_demo` command and `evaluation.json` setup.
- **Frontend (React + TypeScript):** I structured the 5×5 warehouse floor map, role-gated navigation, Load/Unload modal flows, Shuttle Status page, Auditor Dashboard (Recharts), and Admin User Management, using AI to speed up repetitive component markup and TypeScript interface definitions.
- **Testing & Documentation:** I defined the Playwright E2E test scenarios covering all three roles and used AI to help draft test boilerplate and refine the structure of `README.md` and `DESIGN.md`.

## Verification & Concrete Debugging Steps

I reviewed, ran, and verified every part of the system locally before committing:

- **Python / VS Code Environment:** Resolved local Pylance import resolution issues by configuring VS Code to use the project's `.venv` interpreter, then generated and applied Django migrations (`makemigrations` and `migrate`) directly via Git Bash.
- **Idempotent Seeding Check:** Ran `python manage.py seed_demo` twice in a row locally to verify that demo accounts, the 25 grid locations, shuttle record, and sample pallets were not duplicated.
- **React 19 ESLint Fix:** Caught a `react-hooks/set-state-in-effect` lint error in `WarehouseMap.tsx` caused by invoking a `useCallback` fetch helper synchronously inside `useEffect`. Refactored data-fetching effects across the components (`WarehouseMap`, `ShuttlePage`, `AuditorDashboard`, `AdminUsers`, `App`) to use an async function with a cleanup `ignore` flag.
- **Playwright E2E Debugging:** Initial Playwright runs timed out after 5 seconds on the Shuttle, Auditor, and Users tabs due to local dev server response latency. I inspected Playwright's `error-context.md` snapshots, manually verified the tabs loaded properly in the browser, updated the timeouts in `playwright.config.ts`, and re-ran `npm test` until all 3 Chromium tests passed cleanly.

## Remaining Uncertainty

- First-request latency on Render's free tier after inactivity (cold starts) may briefly delay initial login; this is documented in `README.md`.