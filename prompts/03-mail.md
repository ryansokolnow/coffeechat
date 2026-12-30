# 03 · Gmail and Outlook

Review src/gmail.js, the Gmail controls and docs/gmail.md. Preserve the local draft-only flow. Add durable hosted connections and a provider interface with connect, identity, createDraft, status and disconnect. No send operation.

1. Check current Google Gmail and Microsoft Graph documentation for delegated draft creation. List exact scopes, consent implications, test-user setup, permitted redirect URIs and provider review requirements. Use the smallest viable scopes. Never request send-only access or read an inbox for voice training.
2. Use maintained OAuth libraries with state, PKCE, exact callbacks and short sessions. Keep hosted refresh tokens encrypted server-side with managed keys. Bind callbacks to the current user. Handle partial grant, revocation, refresh races, account switch and disconnect. Never log authorization codes, message text or tokens.
3. Show connected identity and destination before approval. Store the exact immutable approved revision and sender account server-side. Revalidate ownership, revision and active account immediately before a separate Save draft click. Reject stale requests even if a client claims approval.
4. Create a Gmail draft with RFC-compliant MIME or an Outlook draft with Graph. Preserve UTF-8, line breaks and one validated recipient. Record provider ID and revision. Prevent concurrent duplicates with a database uniqueness constraint. If a timeout leaves delivery uncertain, show reconciliation instructions instead of silently retrying. Keep mailto as a separate fallback.

Test fake provider callbacks, missing permissions, token expiry, forged state, cross-user access, double-clicks, concurrent tabs, account changes, Unicode, header injection, disconnect and uncertain results. Assert no request ever invokes a send endpoint. Document a manual test using a dedicated mailbox and a fictional recipient.
