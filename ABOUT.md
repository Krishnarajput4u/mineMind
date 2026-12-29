# mineMind handover

## Current state

mineMind is a privacy-centred wellness application foundation. The public showcase targets Vercel. Deployment and live verification are pending.

- Stack — Next.js App Router, React, TypeScript, CSS, PostgreSQL, Drizzle, Zod and Vitest.
- `src/app` contains public pages, the protected application shell and API routes. `src/components` contains the landing experience, forms and synthetic workspace.
- `src/domain` contains validation, import preview and deterministic baseline logic. `src/server/auth` and `src/server/db` contain server-only authentication and database code. `drizzle` contains migrations.
- Public pages and `/demo` work without infrastructure. Demo data is synthetic. Local import previews and check-ins are ephemeral. No health records are persisted.
- Local accounts use scrypt, hashed opaque tokens, server-side sessions, same-origin mutation checks and secure cookie settings in production. Production account access and protected workspace access are disabled. A real email provider, distributed rate limiting and a reviewed database deployment are still required.

## Deployment and checks

Vercel should build the Next.js app directly from GitHub with no custom secrets. Keep database, email and AI credentials unset for the showcase. Production uses security headers and a CSP that permits inline Next.js hydration and styles.

Environment names — `APP_ORIGIN`, `DATABASE_URL`, `POSTGRES_PASSWORD`, `TEST_DATABASE_URL`, `DEV_AUTH_LINKS`, `EMAIL_PROVIDER`, `AI_PROVIDER`, `NVIDIA_BASE_URL`, `NVIDIA_CHAT_COMPLETIONS_PATH`, `NVIDIA_MODEL`, `NVIDIA_API_KEY`. Local setup is documented in `README.md`. Security limitations are in `SECURITY.md`.

The pre-deployment audit passed lint, typecheck, formatting, production build and 32 tests with disposable PostgreSQL. The next priority is to deploy and verify the public showcase. Do not enable real health-data storage or provider integrations without a separate security review.
