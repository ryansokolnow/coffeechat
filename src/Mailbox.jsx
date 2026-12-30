import React, { useState, useEffect, useRef } from "react";
import { authorize, loadGoogle, createGmailDraft } from "./gmail.js";
import { Mail, Check } from "lucide-react";

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
export function Mailbox({ account, onChange }) {
  const mounted = useRef(true);
  useEffect(
    () => () => {
      mounted.current = false;
    },
    [],
  );
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (clientId && !account)
      loadGoogle()
        .then(() => setLoaded(true))
        .catch((e) => setError(e.message));
  }, [account]);
  async function connect() {
    setPending(true);
    setError("");
    try {
      const connected = await authorize(clientId);
      if (mounted.current) onChange(connected);
    } catch (e) {
      setError(e.message);
    } finally {
      setPending(false);
    }
  }
  function disconnect() {
    window.google.accounts.oauth2.revoke(account.token, () => {});
    onChange(null);
  }
  return account ? (
    <>
      <p>
        Connected to <b>{account.email}</b>
      </p>
      <p>
        This connection lasts until you reload or the token expires. Disconnect
        requests revocation of Google access. Your saved Gmail drafts stay in
        your mailbox.
      </p>
      <button className="outline" onClick={disconnect}>
        Disconnect Gmail
      </button>
    </>
  ) : (
    <>
      <p>
        Save approved emails to Gmail Drafts. You send them yourself in Gmail.
        You can also use your default mail app without connecting an account.
      </p>
      {clientId ? (
        <>
          <p>
            Google will ask for your email address and permission to manage
            drafts and send email. Coffeechat only creates drafts. Connecting
            clears previous approvals.
          </p>
          <button
            className="primary"
            disabled={!loaded || pending}
            onClick={connect}
          >
            {pending ? "Connecting…" : "Continue with Google"}
          </button>
        </>
      ) : (
        <>
          <p>
            To enable Gmail, set VITE_GOOGLE_CLIENT_ID in .env.local and restart
            the dev server.
          </p>
          <a
            className="outline"
            href="https://github.com/ryansokolnow/coffeechat/blob/main/docs/gmail.md"
            target="_blank"
            rel="noreferrer"
          >
            Gmail setup guide ↗
          </a>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function SaveDraft({ contact, account, record }) {
  const [state, setState] = useState("");
  const saved = contact.exportedTo === account.email;
  async function save() {
    setState("saving");
    try {
      await createGmailDraft(contact, account);
      record(contact, account.email);
      setState("");
    } catch (error) {
      setState(error.message);
    }
  }
  return (
    <div className="export">
      <button
        className="primary"
        disabled={saved || state === "saving"}
        onClick={save}
      >
        {saved ? <Check /> : <Mail />}
        {saved
          ? "Saved to Gmail"
          : state === "saving"
            ? "Saving…"
            : "Save to Gmail"}
      </button>
      {state && state !== "saving" && <p role="alert">{state}</p>}
    </div>
  );
}
