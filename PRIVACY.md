# Privacy notes

## Development foundation

Account flows store the email address, optional display name, password hash, session-token hashes, verification/reset-token hashes, expiry and revocation timestamps, and limited account lifecycle audit events in the configured PostgreSQL database. Passwords and raw session/one-use tokens are not stored. The local development email adapter returns links in the API response; no email provider or analytics service is configured.

The site contains synthetic demonstration measurements. The CSV/JSON preview reads a selected file in the browser page and does not send it to the server or save it in browser storage. A user-entered demo check-in is discarded when leaving the view. No route currently persists health records or sends data to an AI provider.

The existing static prototype is retained as a separate local fallback/reference. Its root-level scripts and the React implementation both contain demonstration behavior; neither should be used with real health data.

## Future data handling

Before real health-data collection is enabled, document purpose and retention for each field, add owner-scoped export and deletion, and establish consent for any external AI processing. Review the chosen provider's data terms and describe them accurately. No legal compliance claim is made by this project.

Do not submit real health information to this development foundation.
