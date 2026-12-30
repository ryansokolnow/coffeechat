# Connect a Gmail account locally

Coffeechat uses [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) in the current browser tab. Sign-in is optional. No client secret, app password, refresh token or Gmail inbox access is needed.

1. In [Google Cloud](https://console.cloud.google.com/), select a project and enable the [Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com).
2. In Google Auth Platform, configure branding and audience. For an external app in testing, add the Google addresses of the people testing it. Configure data access for email identity and `https://www.googleapis.com/auth/gmail.compose`.
3. Create a [Web application OAuth client](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid). Add the exact JavaScript origin printed by npm run dev, typically `http://127.0.0.1:5173`. If using localhost, register `http://localhost:5173` separately. Do not include a path or trailing slash.
4. Create .env.local if it does not exist. Add just the public web client ID as `VITE_GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com`. Restart npm run dev. Never paste a client secret into a VITE_ variable.
5. Choose **Gmail → Continue with Google**. Check the selected account. Approve a sample draft, then click **Save to Gmail**. Check Gmail Drafts and discard the sample. No message is sent. Editing the text and approving again creates a separate draft.

Google's [compose scope](https://developers.google.com/workspace/gmail/api/auth/scopes) includes permission to send and manage drafts. Coffeechat only calls the [draft creation endpoint](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.drafts/create) for mail. It requests verified email identity to display the selected mailbox. Google access tokens stay in memory. Reloading the tab drops the connection. Connecting or disconnecting resets local approvals. A successful export records the destination email in browser storage to prevent repeat clicks. Existing drafts in Gmail are independent copies.

If a request times out, inspect Gmail before retrying. To remove authorization, disconnect in the app and verify access in [Google Account connections](https://myaccount.google.com/connections). Publishing code on GitHub does not publish an OAuth app. Review Google's restricted scope requirements before offering a hosted service.
