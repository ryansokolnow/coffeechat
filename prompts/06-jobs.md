# 06 · Research and drafting jobs

Implement a user-started queue for a selected set of contacts. Show the number of contacts, operations, estimated model usage and configurable cap before starting. Jobs may produce suggestions only. Mailbox credentials and approval actions must remain inaccessible to workers.

- Persist job IDs, owner, contact revision, operation, input version, status, attempts, timestamps and sanitized error codes. Define queued, running, needs review, failed and cancelled transitions. Use transactional claims, expiring leases and per-user concurrency limits.
- Chain research to drafting only for verified evidence. Pause uncertain identities for human review. Skip opted-out or deleted contacts. Deduplicate identical inputs and discard stale results safely. Never replace manual edits or approved text.
- Add bounded retries for transient failures respecting Retry-After, cancellation, progress, per-row retry, and recovery after worker restart. Track usage without storing raw prompts. Stop at the configured budget. Provide a local fake worker.

Test duplicate submissions, lease expiry, worker crashes, 429s, cancellation mid-request, multi-user fairness, changed contact data and budget exhaustion. Run a 20-contact fictional batch and verify each completed result enters review with zero mailbox writes.
