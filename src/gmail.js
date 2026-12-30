import { ready } from "./workflow.js";

const composeScope = "https://www.googleapis.com/auth/gmail.compose";
const emailScope = "https://www.googleapis.com/auth/userinfo.email";

export function loadGoogle() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(
        new Error(
          "Google could not load. Check your connection and try again.",
        ),
      );
    };
    document.head.appendChild(script);
  });
}

export function authorize(clientId) {
  const oauth = window.google.accounts.oauth2;
  return new Promise((resolve, reject) => {
    const denied = () =>
      reject(
        new Error(
          "Gmail was not connected. Allow the popup and grant the requested permissions to try again.",
        ),
      );
    const client = oauth.initTokenClient({
      client_id: clientId,
      scope: emailScope + " " + composeScope,
      include_granted_scopes: false,
      error_callback: denied,
      callback: async (response) => {
        if (
          !response.access_token ||
          !oauth.hasGrantedAllScopes(response, emailScope, composeScope)
        )
          return denied();
        try {
          const token = response.access_token;
          const expires = Date.now() + Number(response.expires_in) * 1000;
          const result = await fetch(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            {
              headers: { Authorization: "Bearer " + token },
              cache: "no-store",
            },
          );
          if (!result.ok) return denied();
          const { email, email_verified } = await result.json();
          if (!email || !email_verified || !Number.isFinite(expires))
            return denied();
          resolve({ token, email, expires });
        } catch {
          denied();
        }
      },
    });
    client.requestAccessToken({ prompt: "select_account" });
  });
}

function base64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function encodeMessage(contact) {
  const { email, subject, body } = contact;
  if (!contact.approved || !ready(contact))
    throw Error("Approve the draft first.");
  if (
    !/^[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ||
    email.length > 254 ||
    /[\x00-\x1f\x7f]/.test(subject) ||
    subject.length > 500
  )
    throw Error(
      "Check the recipient and subject. Use one address and a single-line subject under 500 characters.",
    );
  // Limit each encoded word to 45 bytes and never split a Unicode code point.
  const words = [""];
  for (const char of subject) {
    if (new TextEncoder().encode(words.at(-1) + char).length > 45)
      words.push("");
    words[words.length - 1] += char;
  }
  const header = words
    .map((w) => "=?UTF-8?B?" + base64(w) + "?=")
    .join("\r\n ");
  const content = base64(body.replace(/\r\n?|\n/g, "\r\n"))
    .match(/.{1,76}/g)
    .join("\r\n");
  const mime = [
    "To: " + email,
    "Subject: " + header,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    content,
  ].join("\r\n");
  return base64(mime)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export async function createGmailDraft(contact, account, request = fetch) {
  if (!account || account.expires <= Date.now())
    throw Error("Reconnect Gmail and approve again.");
  const raw = encodeMessage(contact);
  const uncertain =
    "Could not confirm the save. Check Gmail Drafts before trying again.";
  let response;
  try {
    response = await request(
      "https://gmail.googleapis.com/gmail/v1/users/me/drafts",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + account.token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: { raw } }),
        signal: AbortSignal.timeout(20000),
      },
    );
  } catch {
    throw Error(uncertain);
  }
  if (response.status === 401)
    throw Error("Gmail authorization expired. Disconnect and reconnect Gmail.");
  if (response.status === 403)
    throw Error(
      "Check Gmail API access, consent and the Google Cloud test users.",
    );
  if (!response.ok) throw Error(uncertain);
  const data = await response.json().catch(() => null);
  if (!data?.id) throw Error(uncertain);
  return data.id;
}
