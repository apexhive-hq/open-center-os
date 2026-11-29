# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 2.2.x   | Yes       |

## Reporting a Vulnerability

Please report security issues privately to **`apexhive.hq@proton.me`** rather than opening a public GitHub issue. Include:

- A clear description of the vulnerability and potential impact.
- Reproduction steps or a minimal proof of concept.
- Your affected configuration (`Node` version, `TRUST_PROXY` setting, reverse proxy setup).

We acknowledge reports promptly and coordinate fixes before public disclosure.

## Operational Security Notes

- **Admin Credentials:** Always set `OPENCENTER_ADMIN_PASSWORD` in production. Passwords are stored as salted `crypto.scrypt` hashes, and repeated login failures trigger per-IP + username `429` lockouts.
- **Session Signing Secret:** Set `OPENCENTER_SESSION_SECRET` in production and keep `<data-dir>/session.secret` (`0600`) consistent across restarts. Startup fails closed if an existing `session.secret` does not match `OPENCENTER_SESSION_SECRET`.
- **Reverse Proxies:** Only enable `TRUST_PROXY=true` (and set `OPENCENTER_TRUSTED_PROXY_HOPS` if behind multiple hops) when deployed behind a trusted TLS-terminating proxy so `x-forwarded-for` and `x-forwarded-proto` cannot be spoofed.
- **CORS:** Keep `OPENCENTER_ALLOWED_ORIGINS` restricted to explicit trusted origins; wildcard `*` CORS is never used.
