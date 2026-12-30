# 05 · Write like the student

Extend My voice, the local template and server/agents.js. Add an onboarding flow using 2–5 user-selected, redacted emails. Keep manual entry available and never scan mailboxes by default.

1. Separate verified personal facts from style. Let the student enter school, year, interests, experience, availability and preferred ask. Make fields optional. Infer greeting, sentence length, contractions, directness and sign-off from samples. Show the extracted profile for editing before use. Allow exclusion and deletion of samples.
2. Draft a short subject and plain-text body from approved facts only. Offer an introduction, informational chat, thank-you or follow-up. Reference one relevant verified fact when available. Never invent a connection, referral, achievement or mutual school. Flag missing facts and stale sources.
3. Provide side-by-side revisions and an explicit choice to accept, edit or discard. Include controls for shorter, warmer and more direct. Preserve the previous version and clear approval on replacement. A cancelled request must never update a different contact. Learn from accepted edits only with explicit opt-in.
4. Use schema-validated model output, bounded inputs, source references and a transparent local fallback. Keep sample text out of logs. Do not share examples with a model until the user chooses that action.

Build a deterministic evaluation set with fictional students and contrasting styles. Test sample-name leakage, unsupported claims, copied personal details, word limits, missing evidence, prompt injection and provider failure. Report results separately for deterministic tests and any opt-in model evaluation.
