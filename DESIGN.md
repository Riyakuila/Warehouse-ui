# System Design & Engineering Decisions

## 1. Interpretation of the Brief

The Warehouse Management System (WMS) models a 5×5 automated storage floor (`A1`–`E5`):

- **`A1` (Transfer Point):** Transient entry/exit point for pallets. It never holds persistent stock and cannot be loaded into or unloaded from.
- **`A2`–`E5` (24 Storage Locations):** Each storage cell holds at most one pallet.
- **Shuttle:** Represents the automated carrier transferring pallets between `A1` and storage. Operations complete immediately in the database without physical hardware simulation or movement animations.

## 2. Architecture & Data Relationships

- **Frontend (`wms-ui`):** React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide icons. Communicates with the API through a typed `fetch` client (`src/api.ts`) using JWT Bearer tokens stored in `localStorage`.
- **Backend (`wms-api`):** Django + Django REST Framework + `djangorestframework-simplejwt` + `django-cors-headers`. Uses SQLite locally (honoring `SQLITE_PATH`) and PostgreSQL in production (via `DATABASE_URL`).

### Core Models

- **`User` (extends `AbstractUser`):** Adds a `role` field (`ADMIN`, `AUDITOR`, `TECHNICIAN`).
- **`StorageLocation`:** 25 rows (`code` `A1`–`E5`, `row` `1–5`, `col` `A–E`, `is_transfer_point`).
- **`Pallet`:** `pallet_number` (unique), `barcode` (unique), `item_name`, `quantity` (`>= 1`), `loaded_by` (`ForeignKey` to `User`), and a `OneToOneField` to `StorageLocation` (`on_delete=PROTECT`) to enforce the "one pallet per storage cell" invariant at the database level.
- **`Shuttle`:** `identifier`, `status` (`IDLE`, `ACTIVE`, `CHARGING`, `MAINTENANCE`), `battery_percentage` (`0–100`).
- **`OccupancyHistory`:** `date` (unique), `occupied_count`, `free_count`.

## 3. Workflows & Role-Based Access Control (RBAC)

Permissions are enforced both in the UI (hiding unauthorized tabs and controls) and on the backend via custom DRF permission classes (`IsAdmin`, `IsAuditorOrAdmin`, `IsTechnicianOrAdmin`):

| Feature | Admin | Auditor | Technician |
| :--- | :---: | :---: | :---: |
| Warehouse Map & Pallet Details | Yes | Yes | Yes |
| Shuttle Status | Yes | Yes | Yes |
| Load & Unload Pallets | Yes | No (`403`) | Yes |
| Auditor Dashboard & 7-Day Chart | Yes | Yes | No (`403`) |
| User Administration | Yes | No (`403`) | No (`403`) |

## 4. Historical Occupancy Chart Definition

The 7-day chart on the Auditor Dashboard combines reproducible historical snapshots with live state:

- **Days `today - 6` through `today - 1`:** Seeded daily end-of-day occupancy snapshots in `OccupancyHistory` (`occupied_count + free_count = 24`).
- **Today (`today`):** Computed dynamically on every `GET /api/auditor/dashboard/` request from the live `Pallet.objects.count()`. This guarantees the chart's final day always matches the live warehouse map after any Load or Unload operation.

## 5. Validation, Safeguards & Failure Handling

- **Concurrency Control:** Both `LoadPalletView` and `UnloadPalletView` run inside `transaction.atomic()` using `StorageLocation.objects.select_for_update()` to prevent two technicians from loading into the same location simultaneously.
- **Input & Domain Validation:** Rejects loads to `A1` (`400`), loads to occupied locations (`409`), unloads from `A1` or empty locations (`400`), non-positive quantities (`400`), and duplicate pallet numbers or barcodes (`400`).
- **Admin Self-Protection:** Admins cannot demote, deactivate, or delete their own account (`400`).
- **Idempotent Seeding:** `python manage.py seed_demo` uses `get_or_create` for locations, shuttle, and history, `update_or_create` for the three `EVAL_*` demo accounts, and only seeds sample pallets when the warehouse is empty.
- **Accessibility & Responsiveness:** The 5×5 grid uses both color (green/red/blue) and explicit text/icon indicators (`FREE`, `OCCUPIED`, `TRANSFER`) with a legend, and adapts cleanly across desktop and mobile screens.

## 6. Trade-Offs & Deferred Work

- **Polling vs. WebSockets:** 3-second HTTP polling was chosen over Django Channels/WebSockets to avoid Redis/ASGI deployment complexity on free hosting while still meeting the 5-second sync target.
- **JWT in `localStorage`:** Chosen for straightforward cross-origin deployment between Vercel and Render; HttpOnly cookies with CSRF handling were deferred.
- **Deferred Features:** Full audit trail log of individual Load/Unload events, pagination/search on the user table, and advanced password complexity rules beyond minimum length.