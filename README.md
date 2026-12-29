# mineMind

**Your body has a baseline. Understand when it changes.**

mineMind is a privacy-centred personal wellness product foundation. The repository now has a React and TypeScript application shell, PostgreSQL schema and migration, and a synthetic demonstration workspace. It is not ready to accept real health records.

## What works today

- Responsive public landing experience in reusable React components.
- Public product and information routes, plus working sign-up, sign-in, email verification, password reset, and sign-out flows.
- Application route shell for overview, data, import, check-in, insights, trends, settings, privacy, and account. The shell requires a valid server-side session; its health-data experiences remain synthetic or ephemeral previews.
- Synthetic dashboard, personal-pattern chart, ephemeral contextual check-in, and local CSV/JSON mapping and validation preview. The preview does not upload or save data.
- Typed deterministic baseline and import-domain modules with Vitest tests.
- Zod measurement input schema and a server-side PostgreSQL connection helper.
- PostgreSQL schema and versioned Drizzle migrations, including account, session, verification-token, and reset-token tables.
- Health endpoint at `/api/health`.

## Stack

- Next.js App Router, React, and TypeScript.
- PostgreSQL with Drizzle ORM and Drizzle Kit migrations.
- Zod for input validation.
- Vitest, ESLint, TypeScript, and Prettier for project checks.
- CSS design tokens and components preserve the warm off-white, charcoal, and sage prototype.

See [ARCHITECTURE.md](ARCHITECTURE.md), [SECURITY.md](SECURITY.md), and [PRIVACY.md](PRIVACY.md) for implementation boundaries and review items.

## Requirements and local setup

Use Node.js 22 or later and npm. The public showcase runs without PostgreSQL. For local account development, Docker Compose is configured in `compose.yaml`.

```powershell
npm ci
npm run env:local
docker compose up -d postgres
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`. The setup command creates an ignored `.env` with random local credentials and refuses to overwrite an existing file. If you already have a local database volume, keep its credentials in `.env` and set `POSTGRES_PASSWORD` to match its database role before starting Compose. Development verification links are available only with `DEV_AUTH_LINKS=true`.

If you change the Drizzle schema, generate a migration and review it before applying:

```sh
npm run db:generate
npm run db:migrate
```

`DATABASE_URL` must point to PostgreSQL for account flows and migrations. Do not use a production database for local development.

## Environment variables

See [.env.example](.env.example) for names and empty placeholders. `APP_ORIGIN` must be the exact browser origin when accounts are enabled. `DEV_AUTH_LINKS` is honored only in development. Production currently disables account access. The public showcase and `/demo` need no database or environment variables. NVIDIA settings are reserved for a future server integration. Never commit credentials.

## Public deployment

Import the GitHub repository into Vercel as a Next.js project. Use the default build command and Node.js 22 or later. No database, email, or AI credentials are needed for the showcase. Production account and protected workspace access remain closed. See [SECURITY.md](SECURITY.md) before enabling any account features.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run format:check
npm run build
```

Tests cover baseline aggregation and coverage, import parsing/mapping/validation, auth input and password handling, CSRF checks, rate-limit behavior, and optional PostgreSQL auth integration tests. Set `TEST_DATABASE_URL` to a disposable PostgreSQL database to run the integration cases.

## Current limitations

- No production email provider or distributed rate-limit backend is configured. Production auth routes return unavailable until those dependencies are configured.
- App routes currently show synthetic/ephemeral health-data previews. No route persists health data.
- The local import preview reads files in page memory and validates for demonstration. Server-side import, ownership checks, and persistent import are not implemented.
- Check-ins are ephemeral. Export, deletion, consent records, AI analysis, provider health, and audit event writes are not implemented.
- The app has not been independently reviewed for security, privacy, accessibility conformance, or regulatory requirements.

Do not upload real health information to this development foundation. mineMind is not a medical device and does not provide diagnoses, treatment, or medical advice. Its observations may be incomplete and should not replace professional healthcare.

## Next phase

Add owner-scoped health-data API operations and persistence, with cross-user authorization tests, before enabling real health-data imports.
