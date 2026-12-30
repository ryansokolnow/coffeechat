# 01 · Accounts and storage

Build a hosted mode for two students who share code but keep separate contact lists and writing samples. Retain the existing local mode without credentials.

1. Trace src/main.jsx, src/workflow.js, vite.config.js and server/agents.js. Extract a repository interface and move the model endpoints into a separately runnable Node server. Use shared request schemas and a typed API client. Keep the local adapter functional. Do not expose the Vite dev server in production.
2. Add Postgres migrations for users, sessions, contacts, sources, voice profiles, draft versions, approvals, provider exports and activity events. Use foreign keys that enforce ownership, per-owner normalized email uniqueness, revision numbers and timestamps. Give a contact multiple immutable draft revisions. Never accept owner IDs from the browser.
3. Implement sign-in via a maintained OIDC library with authorization code flow, PKCE, state and nonce. Separate sign-in from mailbox consent. Check issuer, audience, expiry and verified identity. Use rotating server sessions, secure HttpOnly cookies in production, CSRF protection and origin checks. Add sign-out, export and account deletion.
4. Preview a one-time import from coffeechat-v1. Exclude examples, list invalid rows, preserve user edits, clear legacy approvals and deduplicate on retry. Leave the original data untouched until explicit cleanup.
5. Document local database setup, migrations, restore and environment validation. Use a disposable database in tests.

Prove Alice cannot read, edit, export or infer Bob’s records by swapping IDs. Test session expiry, concurrent edits returning a conflict, repeated imports, interrupted migration rollback, account deletion, and a fresh no-key launch. Include API examples for subsequent phases.
