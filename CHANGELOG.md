# Changelog

All notable changes to `open-center-os` are documented in this file.

## [2.2.2] - 2026-11-29

- **POS Catalog Duplicate Guard:** `POST /api/catalog` (`createCatalogItem` / `findCatalogItemByTitle`) now rejects duplicate normalized `title` or `titleZh` values within the same branch (`409 CATALOG_TITLE_EXISTS`), matching `POST /api/courses` behavior while allowing identical titles across branches.
- **Version Surfacing:** Surfaced `v2.2.2` consistently across `server/package.json`, `GET /api/health`, `GET /api/config`, CLI `--help`, and the CLI startup listening banner.
- **Documentation & Repository Hygiene:** Added GitHub Actions CI badge, `pnpm` prerequisite and source-only/Docker clarification, concise post-login first-hour setup guide (`Teachers -> Courses -> Enroll -> POS -> Portal`), `CHANGELOG.md`, and `SECURITY.md`.

## [2.2.1] - 2026-11-29

- **Session Secret Persistence & Fail-Closed Guard:** `OPENCENTER_SESSION_SECRET` now persists to `<data-dir>/session.secret` (`0600`) when missing and fails closed on startup if `<data-dir>/session.secret` already exists with a mismatched secret.
- **Course Title Duplicate & Ambiguity Guards:** `createCourse` rejects duplicate normalized titles per branch (`409 COURSE_TITLE_EXISTS`) and `findCourseByTitle` fails with `409 COURSE_TITLE_AMBIGUOUS` if multiple rows match.
- **SQLite Permission Hardening:** Enforced `0700` on the database directory and `0600` on SQLite database, `-wal`, and `-shm` files.

## [2.2.0] - 2026-11-26

- **Security & Auth Overhaul:** Per-user salted `crypto.scrypt` password hashing, SQLite-backed `sessions` table with server-side logout revocation, login lockout rate limiting, safe cookie parsing (`URIError` guard), `TRUST_PROXY=true` gating, and 128-bit `passCode` entropy with database-backed SVG pass rendering.
- **Multi-Branch & Trilingual ERP:** Teacher roster, schedule/teacher branch isolation, multi-item Touch POS cart with EN/ZH receipts & CSV export, CRM leads, and deterministic ISO QR portal.
