# mineMind

**Your body has a baseline. Understand when it changes.**

mineMind is a privacy-centred personal wellness product concept. This repository currently contains a responsive, static preview with synthetic demo measurements and local file preview. It is not a complete multi-user health-data service and must not be used to store real health information.

## What is here

- Public product landing page with safety and privacy messaging.
- Responsive demo dashboard with synthetic HRV, resting heart rate, and sleep values.
- Deterministic median comparison for a 30-day reference window and 7-day recent window. At least 14 reference observations are needed to show a provisional comparison. These are product coverage rules, not medical thresholds.
- Trends view and a short self-reported check-in preview.
- CSV and JSON file structure preview in the browser, capped at 5 MB. A selected file is read in page memory only; it is not uploaded, saved, or imported.
- Keyboard focus states, skip link, semantic labels, and reduced-motion support.

The dashboard illustration and demo data are synthetic. The check-in is not saved. Authentication, server-side authorization, database storage, account management, AI processing, exports/deletion, and production data import are not implemented. The app does not make an external AI request.

## Run locally

No dependencies or build step are required. Open `index.html` in a modern browser, or serve the folder with any static file server. For example, with Python installed:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Data format preview

CSV preview expects a header and consistent column count. Example:

```csv
date,hrv_ms,resting_heart_rate_bpm,sleep_hours
2025-05-01,48,60,7.1
2025-05-02,50,58,7.4
```

JSON preview accepts an array of objects or `{ "records": [...] }`. File preview only identifies columns and displays up to five rows. It does not validate units, map fields, remove duplicates, or save measurements.

## Architecture

This preview is plain HTML, CSS, and browser JavaScript so it can be inspected and run without a package manager. The current repository had no application framework, backend, database, authentication, or deployment setup to extend. See [ARCHITECTURE.md](ARCHITECTURE.md) for the next secure implementation boundary.

## Quality checks

The deterministic baseline helper includes small runtime self-checks for a known median and an insufficient-data case. Run a syntax check with:

```sh
node --check app.js
```

No automated browser or backend suite is present. This preview does not establish account isolation, authentication security, or production readiness.

## Privacy and safety

Do not upload real health records to this preview. It has no secure account boundary, backend, or encrypted storage. Files remain in browser memory only while the page is open. The preview does not call an AI provider or claim that an AI analysis occurred.

mineMind provides personal wellness insights based on uploaded measurements and self-reported information. It is not a medical device and does not provide diagnoses, treatment, or medical advice. Its observations may be incomplete and should not replace professional healthcare.

## Next implementation milestones

1. Select and document a maintained application framework and managed PostgreSQL deployment.
2. Add server-side authentication, verified email flows, secure sessions, rate limits, and ownership-scoped API operations.
3. Implement validated CSV/JSON import with explicit mappings, normalized records, deterministic deduplication, and deletion/export.
4. Add questionnaire persistence and consent records.
5. Add a backend-only AI provider integration only after checking the provider's current model, endpoint, and data terms; require explicit consent and validate outputs.
6. Add cross-user authorization tests, import/baseline tests, CI, migrations, backups, and deployment procedures before accepting real records.

There are no environment variables or database migrations in this static preview.
