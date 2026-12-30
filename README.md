# Coffeechat

Research finance professionals, draft a networking email in your voice, and review it before saving a copy in Gmail or opening your mail app. Coffeechat never sends email.

**[Start the full build in Codex](prompts/README.md)** · [Gmail setup](docs/gmail.md) · [Dark mode preview](docs/dark.png)

The [prompt pack](prompts/) contains a copyable full-build prompt and eight feature briefs with tests. It covers accounts, design, Gmail and Outlook, contact discovery, writing style, batch research, follow-ups and release checks. Hosted accounts, Outlook integration and automated follow-up tracking are planned work.

![Outreach queue with fictional sample contacts](docs/dashboard.png)

## Run locally

Use Node.js 24 and npm. Each contributor can run their own copy without a paid account.

```sh
git clone https://github.com/ryansokolnow/coffeechat.git
cd coffeechat
npm ci
npm run dev
```

Open the printed loopback URL. The five sample contacts use fictional details and example.com addresses. **Remove samples** clears them.

1. Open **My voice**. Set your name, introduction and sign-off. Add a few redacted writing samples if you plan to use AI.
2. **Add contact** with a known email, role and firm. You can paste a LinkedIn profile URL and a sentence about their work. LinkedIn is a manual reference. The app never signs into it or scrapes it.
3. Edit the template directly or use **Rewrite**. Optional research saves a note separately. Check its citations, then rewrite with AI to incorporate it. Local templates use your manually written notes only.
4. Optionally [configure Gmail](docs/gmail.md) and connect a mailbox before reviewing. Check the sender, recipient, facts, subject and body. **Approve draft** unlocks a separate **Save to Gmail** or **Open in mail** action. Edits clear approval. Sending stays in your mail app.
5. Use the status filters to find drafts that need review. The moon and sun buttons switch between grayscale light and dark themes.

## Optional OpenAI features

Copy `.env.example` to `.env.local`, set your own `OPENAI_API_KEY`, and restart the dev server. Keep this file private. Requests can incur charges. No calls to OpenAI run on startup.

- **Research** uses [web search](https://developers.openai.com/api/docs/guides/tools-web-search/) for a named contact on the supplied firm domain. It shares name, role, firm and domain. Results require an HTTPS citation from that domain. Verify the identity and facts yourself.
- **Write with AI** sends the name, role, firm, research note, introduction, sign-off and writing samples. It uses the samples for style. Avoid private material. The default [model](https://developers.openai.com/api/docs/models/gpt-5.4-mini) can be overridden in the environment.

Contacts, approvals and writing samples live in browser local storage, unencrypted and specific to this origin. Use a trusted browser profile and avoid reusing this port for other projects. Clearing site data removes your work. The GitHub repo shares code only. Do not commit real contacts, personal emails, or keys.

## Build together

- **Research track** · Start in `server/agents.js`. Add a reviewed import from a permitted directory or CSV, with duplicate detection and a source for each contact.
- **Drafting track** · Start in `src/workflow.js` and `src/main.jsx`. Add side-by-side revision previews and redacted examples for testing tone.
- **Shared rule** · Keep approval tied to one recipient and one version. Never auto-send. Use separate branches and review each other's pull requests.

```sh
npm run check
npx playwright install chromium
npm run e2e
```

The first command runs unit tests with simulated model responses and a production build. Browser tests run on desktop and mobile layouts. The Vite plugin in `vite.config.js` serves the AI endpoints only during local development. The static build supports local templates. Keep this prototype on loopback until it has authentication, access controls and request limits.
