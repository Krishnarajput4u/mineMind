# Architecture and implementation boundary

## Current preview

`index.html`, `styles.css`, and `app.js` form a dependency-free static site. Browser JavaScript renders the synthetic dashboard, computes its demo medians, reads selected CSV/JSON files for a bounded preview, and renders an ephemeral check-in confirmation. There is no API, identity provider, database, AI client, or server-side data path.

The file input is intentionally preview-only. Content is escaped before it is placed into HTML. File reads are limited to 5 MB, JSON structure is checked, and CSV quoting/column counts are checked. No original upload is retained by this code.

## Required production shape

The static preview cannot safely meet the brief's multi-user data requirements. A production implementation needs:

- A maintained server application with authentication and backend authorization on every private operation.
- PostgreSQL tables with a user owner key and ownership constraints for measurements, imports, check-ins, consent, and analysis records.
- Secure, HttpOnly session cookies, HTTPS, CSRF controls, rate limits, verified email and single-use hashed reset tokens.
- Server-side import validation and normalization; browser file previews must not be treated as validated records.
- Deterministic baseline code operating on validated, owner-scoped records.
- An AI provider adapter that is callable only on the server after consent, sends minimized data, validates a strict response schema, and handles provider failure without inventing results.
- Export/deletion operations scoped to the authenticated owner and tested against cross-user resource IDs.

No framework or paid hosting choice is made here because the repository supplied no existing stack, operational constraints, provider accounts, or cost requirements. The preview has no production deployment claim.

## Baseline rule in preview

The demo calculates the median of its first 30 synthetic daily values as a reference and the last seven as recent. It returns insufficient-data status below 14 reference observations. The sample keeps observations at one value per day. Production code must define date windows explicitly, use validated units, account for missing dates, and report coverage and period boundaries; it must not treat these demo values as a medical range.

## External services and environment

The preview uses no external API. It has no environment variables, secrets, migrations, or service health checks. Do not add provider credentials to client code. Before adding an AI integration, verify the provider's current official API contract and data handling terms and record the source/date in the implementation documentation.
