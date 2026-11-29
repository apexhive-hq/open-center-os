# open-center-os

[![CI](https://github.com/apexhive-hq/open-center-os/actions/workflows/ci.yml/badge.svg)](https://github.com/apexhive-hq/open-center-os/actions/workflows/ci.yml)

Self-hosted multi-branch operations server (`node:sqlite` on Node >= 24) and trilingual UI (EN/繁中/簡中) for learning centers, tutoring studios, and appointment-based service businesses. Run student & CRM trial leads, weekly class timetables & teacher rosters, QR check-in passes, touch POS invoicing & refunds with bilingual EN/ZH receipts, and multi-branch revenue analytics in one self-contained Node + SQLite deployment.

```
+-----------------------------------------------------------------------------+
|                        open-center-os v2.2.2 Architecture                    |
+-----------------------------------------------------------------------------+
|  Web App Shell (server/public) ---> Node 24 HTTP + node:sqlite (server/src)  |
|  - scrypt + SQLite Session Auth     - Login Rate Limit + Strict CORS        |
|  - BI Analytics & Bar Chart         - CRM Leads (Inquiry -> Trial -> Convert)|
|  - Weekly Timetable & Roster        - Roster Check-In (Present/Absent/Makeup)|
|  - Multi-Item POS Cart & Print      - Mark Paid / Void / Refund & INV-No     |
|  - Multi-Branch SQLite Store        - qrcode-generator ISO SVG + Portal      |
+-----------------------------------------------------------------------------+
```

## Security & Authentication Model

- **Session / Bearer Admin Auth & Persistent Signing Secret:** Mutating and PII routes (`/api/branches`, `/api/students`, `/api/leads`, `/api/invoices`, `/api/pos/checkout`, `/api/schedule`, `/api/checkin`, `/api/analytics`) require an authenticated admin session (`POST /api/auth/login` issuing an `HttpOnly; SameSite=Lax` HMAC-SHA256 cookie and Bearer token backed by a SQLite `sessions` store). The default admin username is **`admin`** (`POST /api/auth/login` accepts `{ "username": "admin", "password": "..." }` and defaults `username` to `"admin"` when omitted). `POST /api/auth/logout` revokes the session token server-side. Set `OPENCENTER_SESSION_SECRET` in production; it is persisted to `<data-dir>/session.secret` (`0600`) when missing, and startup fails closed if `<data-dir>/session.secret` already exists with a mismatched secret.
- **scrypt Password Storage & Login Lockout:** Admin credentials are stored as per-user salted `crypto.scrypt` hashes with timing-safe verification, and `POST /api/auth/login` enforces per-IP + username lockout backoff (`429`) on repeated failures.
- **Admin Password Persistence on Restart:** Set `OPENCENTER_ADMIN_PASSWORD` in production (or `--admin-password`). On first startup against a fresh database with no password set, a random CSPRNG password is generated and logged once; on subsequent restarts without `--admin-password` / `OPENCENTER_ADMIN_PASSWORD`, the existing admin hash in SQLite is preserved rather than overwritten. Data directory permissions are restricted to `0700` and SQLite files (`open-center.sqlite`, `-wal`, `-shm`) to `0600`.
- **Trusted Proxy Opt-In:** `x-forwarded-proto` and `x-forwarded-for` are only honored when `TRUST_PROXY=true` is explicitly configured.
- **Locked CORS:** Wildcard `Access-Control-Allow-Origin: *` is disabled. Same-origin requests matching `Host` and protocol (honoring `x-forwarded-proto` only when `TRUST_PROXY=true`) are permitted; cross-origin access is permitted only for origins explicitly listed in `OPENCENTER_ALLOWED_ORIGINS`.
- **Public Read-Only Endpoints:** `/api/health`, `/api/config`, `/api/auth/me`, `/api/portal/:passCode` (rate-limited; masked contact + credit balance only), and `/api/pass/:passCode.svg` (rendered strictly from authentic database pass records with 128-bit `passCode` entropy).

## Quickstart

**Prerequisites:** **Node >= 24.0.0** (built-in unflagged `node:sqlite`, matching `engines.node` in `server/package.json` and `node:24-slim` in `Dockerfile`) and **pnpm** (e.g. `corepack enable` or `npm install -g pnpm`).

`open-center-os` runs directly from source or Docker (there is no published npm package or hosted public demo URL).

```bash
git clone https://github.com/apexhive-hq/open-center-os.git
cd open-center-os/server
pnpm install --ignore-scripts
pnpm run build
OPENCENTER_ADMIN_PASSWORD="change-me-local" node dist/src/cli.js serve --seed --port 3800 --data-dir ./data
```

### First-Hour Setup (After Sign-In)

1. **Teachers:** Add branch instructors under **Teachers** so timetable slots bind to real staff records.
2. **Courses:** Create course packages (default credits, price, bilingual EN/ZH titles) or POS catalog SKUs under **Courses / Catalog**.
3. **Enroll:** Register students and assign them to weekly **Timetable** slots.
4. **POS:** Ring up course packages or materials in the multi-item **Touch POS** cart to issue bilingual EN/ZH receipts (`INV-...`) and deduct/grant credits.
5. **Portal:** Open or scan a student's deterministic QR pass (`/api/pass/:passCode.svg` -> `/portal/:passCode`) for read-only balance lookup and class check-in.

### Docker (Durable Volume, Opt-In Demo Seeding)

```bash
docker build -t open-center-os .
docker run -d -p 3800:3800 \
  -e OPENCENTER_ADMIN_PASSWORD="change-me-prod" \
  -e OPENCENTER_SESSION_SECRET="replace-with-random-64-hex" \
  -v open-center-data:/app/data \
  open-center-os
```

Set `-e DEV_SEED=true` only in development if you want demo branches/students seeded when the database has zero branches. `OPENCENTER_SESSION_SECRET` (if set) or an auto-generated secret is stored at `/app/data/session.secret` (`0600`) so active sessions stay valid across container restarts.

### Backups (`node:sqlite` WAL Mode)

SQLite runs with `journal_mode=WAL` and `busy_timeout=5000`. To back up safely, either stop the server first (triggering a clean WAL checkpoint) or copy `open-center.sqlite` together with `open-center.sqlite-wal` and `open-center.sqlite-shm` (plus `session.secret` if used).

Open `http://127.0.0.1:3800/` and sign in with username `admin` (default) and your configured admin password.

Run the integration test suite:

```bash
cd open-center-os/server && pnpm test
```

---

License: [MIT](LICENSE) · Changelog: [CHANGELOG.md](CHANGELOG.md) · Security: [SECURITY.md](SECURITY.md) · Support: `apexhive.hq@proton.me`.
