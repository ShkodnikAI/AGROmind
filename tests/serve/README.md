# tests/serve — live HTTP gates

`auth-probe.mjs` — MX-004-style matrix against a fresh `mlog serve main.mlog` (CI gate **G05**).
Proves the session_auth surface by RUN, not by reading source: register/login/logout, CSRF
double-submit, role gate (`requires=[owner]`), no user enumeration, session cookie, public cards,
owner-gated garden demo export. 15 checks.

## Run locally
```bash
METALOGOS_HMAC_KEY=dev-key mlog serve main.mlog &   # fresh process
node tests/serve/auth-probe.mjs                      # exit 0 = green
```
The probe registers `gardener1`; run against a FRESH serve (a re-run hits the duplicate-username 409).

## Upstream provenance
Adapted from STAPEL `docs/research/mlog-serve-session-auth.md` (MX-004, 16/16 on v0.42.0)
and `scripts/mlog-serve-check.sh`. AGROmind routes differ; the auth contract is the same.
