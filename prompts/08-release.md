# 08 · Verify and prepare a release

Audit the implemented phases against prompts/01 through 07. Fix reproducible failures. Label missing provider access honestly. Prepare the app for a separate deployment decision.

1. Add clean-install CI for type checks, formatting, unit and database integration tests, production build and Playwright using fake providers. Use read-only permissions and no production secrets on pull requests. Exercise both local and hosted modes.
2. Test a complete fictional journey from onboarding through discovery, evidence review, drafting, edits, approval, mailbox export and a manually recorded reply. Verify a second user cannot access any of it. Include mobile and dark mode. Assert there are no outgoing sends.
3. Review authentication, tenancy, OAuth storage, CSRF, input limits, URL handling, redacted logs, rate limits, secret scanning and dependency audit results. Check data export, account deletion, provider revocation and backup restoration. Fix findings and document residual risks.
4. Provide a production server start command, health probes, configuration validation, database migration and rollback instructions, TLS and cookie settings, usage limits and a deployment checklist. Keep the Vite dev server private. Include a plain-language data flow and retention summary.
5. Rehearse setup from a fresh clone using disposable resources. Update README, screenshots, sample configuration and the contributor guide. Report exact commands and results. Do not publish, send live email or claim OAuth verification without evidence.
