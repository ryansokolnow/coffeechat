# Build Coffeechat with Codex

Open the repo in Codex and paste the block below for a full build. For one feature, use the shorter prompt and change the filename. These are implementation briefs, not runtime instructions for the email model.

## Full build

```text
Read AGENTS.md, README.md and prompts/README.md. Implement prompts/01-workspace.md through prompts/08-release.md in numeric order. Work in this checkout. Inspect the current app, run its tests, and make a short checklist against each acceptance test. Build the actual UI, handlers, persistence, tests and documentation for every missing capability. Preserve working functionality. Do not stop at a plan or a collection of disconnected mockups.

After each phase run the applicable checks, repair failures, and record the verified result and next step in a local progress file under private/. Resume from that file and the actual code when interrupted. Use documented test adapters when credentials are unavailable. Keep working on independent features and distinguish simulated coverage from real provider validation. Do not create paid resources or send mail. Finish with the local launch command, verification results, screenshots using fictional data and any remaining operator setup.
```

## Single feature

```text
Read AGENTS.md and implement prompts/02-design.md end to end. Inspect the existing behavior, keep working features intact, and satisfy the acceptance tests in that file. Run npm run check and npm run e2e. Report files changed and any unverified behavior.
```

## Suggested split for two people

Start together on [01 · Accounts and storage](01-workspace.md) and agree on the API shapes. Use separate branches. One person owns [02 · Interface](02-design.md), [05 · Voice](05-voice.md) and [07 · Pipeline](07-pipeline.md). The other owns [03 · Mail](03-mail.md), [04 · Discovery](04-research.md) and [06 · Jobs](06-jobs.md). Agree on contact, approval and job events before merging. Pair on [08 · Release](08-release.md).

The current build is local. Each brief describes the next iteration and has its own completion checks.
