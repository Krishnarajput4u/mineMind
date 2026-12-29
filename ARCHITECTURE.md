# Architecture

## Repository audit and decision

The project began with a static HTML/CSS/JavaScript prototype. Its landing page, synthetic dashboard/trends, ephemeral check-in, browser-local CSV/JSON mapping preview, deterministic baseline module, and focused tests were migrated into React components and typed domain modules. The original files remain as a fallback/reference while the React version is still being validated against the full prototype.

## Selected stack

- **Next.js App Router + React + TypeScript:** one deployable application with file-system public/application routes and server route handlers. A nested application layout gives the next phase one place to enforce server-side authentication.
- **PostgreSQL + Drizzle ORM/Kit:** relational ownership and foreign keys with schema-as-code and reviewable SQL migrations.
- **Zod:** typed validation at future API trust boundaries; the initial measurement schema is implemented and tested.
- **Vitest, ESLint, TypeScript, Prettier:** isolated domain tests, lint, static types, formatting, and production build checks.
- **Plain CSS:** retains the existing visual language without introducing a utility CSS dependency.

This uses one full-stack app, not separate services. The choice was checked against the official [Next.js installation guide](https://nextjs.org/docs/app/getting-started/installation) and [Drizzle migration guide](https://orm.drizzle.team/docs/migrations) on 2026-12-27. Local Node is 26.13.0; Next.js documents Node 20.9 as its minimum.

## Structure

```text
src/
  app/                  Next.js layouts and routes
    (public)/[slug]/    Public information pages
    (public)/sign-in/   Account sign-in
    (public)/sign-up/   Account registration
    (public)/...        Verification and password recovery flows
    app/                Session-protected application routes
    api/health/         Minimal service health response
  components/           Shared header/footer and React demo workspace
  domain/
    baseline.ts         Deterministic metric aggregation and comparison
    importer.ts         CSV/JSON preview parsing and explicit mapping checks
    validation/         Zod request/domain schemas
  server/auth/          Passwords, sessions, tokens, auth services, and request protections
  server/db/            PostgreSQL pool and Drizzle schema
drizzle/                Generated PostgreSQL migration and snapshots
```

No empty authentication or AI-provider modules were added. Those modules should arrive with their real behavior in the next phases.

## Routes and access control

The public route set includes `/`, `/product`, `/how-it-works`, `/privacy`, `/safety`, `/about`, `/contact`, `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`, and `/verify-email`. Registration creates an unverified account; sign-in requires verification. Development can return one-time links to the caller when `DEV_AUTH_LINKS=true`. No production mail provider exists, so production registration is unavailable until one is configured.

The `/app` shell and `/app/{data,import,check-in,insights,trends,settings,privacy,account}` routes require a valid database-backed session in the nested server layout. The overview, trend, check-in, and import experiences use synthetic or ephemeral demo state; the other views are labeled placeholders. API auth mutations require same-origin `Origin` and JSON content type. Session cookies are HTTP-only, SameSite Lax, secure in production, and use the `__Host-` prefix there. Sessions and one-use email/reset token values are stored as SHA-256 hashes. Passwords use Node scrypt. A reset revokes the account's sessions.

`GET /api/health` reports that the web process can respond. It does not check PostgreSQL.

## Database foundation

Migrations `drizzle/0000_fine_talon.sql` and `drizzle/0001_conscious_whizzer.sql` prepare:

- `users`, `sessions`, and `user_preferences`
- `email_verification_tokens` and `password_reset_tokens`
- `data_imports` and `health_measurements`
- `questionnaires` and `questionnaire_responses`
- `baseline_snapshots`
- `ai_consents`, `analysis_sessions`, and `insights`
- `audit_events`

User-owned rows have a `user_id` foreign key and owner-oriented indexes. Cascading deletion is configured for user data. Health values support a numeric or text value with a database check requiring exactly one representation. The schema does not provide row-level security or automatic per-request ownership filtering; API repositories must scope every query to the authenticated user. No records are seeded. The migration has been generated and reviewed but has not been applied to a live PostgreSQL server in this phase.

The audit table intentionally has no free-form payload column, to avoid turning logs into another store for health records. Auth lifecycle writes are recorded; retention/archival policy is not implemented.

## Environment and data flow

`.env.example` has local DB and auth settings plus future server-side NVIDIA variables. Auth flows use the DB pool. No AI variable is read by browser code and no AI provider call exists. The in-memory rate limiter is for local development only; production endpoints fail closed until a distributed limiter is connected.

The UI's file preview remains browser-local. Parsing and validation are not yet wired to an API or persistence. When that happens, repeat validation on the server and require authentication before every data operation.

## Local development and migrations

```powershell
npm ci
npm run env:local
docker compose up -d postgres
npm run db:migrate
npm run dev
```

Generate and inspect a migration after changing `src/server/db/schema.ts`:

```sh
npm run db:generate
npm run db:migrate
```

Migration commands need a working `DATABASE_URL`; schema generation does not connect to PostgreSQL. Compose binds to loopback and reads its password from the ignored local environment file. Existing volumes require matching credentials.

## Quality commands

```sh
npm run lint
npm run typecheck
npm test
npm run format:check
npm run build
```

## Not implemented

Production email delivery and distributed rate limiting, persistent health-data API operations, server-side imports, stored check-ins, export/deletion, baseline snapshot persistence, AI consent workflow, NVIDIA integration, deployment, backups, and production monitoring remain future work. This foundation is not ready for real health records.
