import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Moon,
  Sun,
  Coffee,
  Plus,
  Search,
  Check,
  Feather,
  Globe,
  ArrowUpRight,
  NotebookPen,
  X,
  Trash2,
  PenLine,
  Mail,
  ShieldCheck,
  Users,
  RefreshCw,
} from "lucide-react";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "./style.css";
import { Mailbox, SaveDraft } from "./Mailbox.jsx";
import {
  approve,
  compose,
  defaultVoice,
  edit,
  examples,
  ready,
  template,
} from "./workflow.js";

const key = "coffeechat-v1";
const initial = JSON.parse(localStorage.getItem(key) || "null") || {
  contacts: examples(),
  voice: defaultVoice,
};
function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Avatar({ name }) {
  return (
    <span className="avatar">
      {name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")}
    </span>
  );
}
function Field({ label, area = false, value, ...props }) {
  const Tag = area ? "textarea" : "input";
  return (
    <label>
      {label}
      <Tag
        required
        maxLength={area ? 1200 : 140}
        defaultValue={value}
        {...props}
      />
    </label>
  );
}
function App() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("coffeechat-theme") === "dark",
  );
  const [account, setAccount] = useState(null);
  const [filter, setFilter] = useState("All");
  const currentRequest = useRef(null);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("coffeechat-theme", dark ? "dark" : "light");
  }, [dark]);
  function switchMailbox(next, expired = false) {
    setFilter("All");
    setAccount(next);
    setContacts((list) => list.map((d) => ({ ...d, approved: false })));
    if (!expired) open("");
  }
  useEffect(() => {
    if (!account) return;
    const timer = setTimeout(
      () => switchMailbox(null, true),
      Math.max(0, account.expires - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [account]);
  function recordExport(sent, email) {
    setContacts((list) =>
      list.map((d) => (d === sent ? { ...d, exportedTo: email } : d)),
    );
  }
  const [contacts, setContacts] = useState(initial.contacts);
  const [voice, setVoice] = useState(initial.voice);
  const [selected, select] = useState(contacts[0]?.id);
  const [query, search] = useState("");
  const [modal, open] = useState("");
  const [ai, enable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [failure, fail] = useState("");
  const [storageError, warn] = useState(false);
  useEffect(() => {
    try {
      // Gmail approval is valid only for the active tab and selected mailbox.
      const stored = account
        ? contacts.map((d) => ({ ...d, approved: false }))
        : contacts;
      localStorage.setItem(key, JSON.stringify({ contacts: stored, voice }));
      warn(false);
    } catch {
      warn(true);
    }
  }, [contacts, voice, account]);
  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((r) => enable(r.enabled))
      .catch(() => enable(false));
  }, []);
  const stage = (d) => (d.approved ? "Approved" : d.body ? "Review" : "New");
  const visible = contacts
    .filter((d) => filter === "All" || stage(d) === filter)
    .filter((c) =>
      [c.name, c.role, c.firm, c.email]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  const c = visible.find((item) => item.id === selected) || visible[0];
  const update = (next) =>
    setContacts((list) =>
      list.map((item) => (item.id === next.id ? next : item)),
    );
  const change = (patch) => {
    setFilter("All");
    select(c.id);
    update(edit(c, patch));
  };
  const show = (title) => {
    fail("");
    setResult(null);
    open(title);
  };
  const close = () => {
    currentRequest.current?.abort();
    setBusy(false);
    open("");
  };
  const save = (fn) => (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(
      [...new FormData(e.target)].map(([k, v]) => [k, v.trim()]),
    );
    if ([...e.target.elements].some((el) => el.required && !fields[el.name]))
      return fail("Fill in the required fields.");
    fn(fields);
  };
  async function run(kind, fields) {
    const controller = new AbortController();
    currentRequest.current = controller;
    setBusy(true);
    fail("");
    setResult(null);
    try {
      const res = await fetch("/api/" + kind, {
        signal: controller.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: c.name,
          role: c.role,
          firm: c.firm,
          ...fields,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      if (!controller.signal.aborted) setResult(data);
    } catch (error) {
      if (!controller.signal.aborted) fail(error.message);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  function saveContact(data) {
    if (
      contacts.some(
        (item) =>
          item.email.toLowerCase() === data.email.toLowerCase() &&
          (modal === "Add contact" || item.id !== c.id),
      )
    )
      return fail("That email is already in your queue.");
    if (modal === "Add contact") {
      const id = crypto.randomUUID();
      setContacts([
        { id, ...data, ...template(data, voice), approved: false },
        ...contacts,
      ]);
      setFilter("All");
      select(id);
      search("");
    } else {
      change({
        ...data,
        demo: false,
        sources: ["name", "role", "firm", "note"].every((k) => data[k] === c[k])
          ? c.sources
          : [],
      });
      search("");
      select(c.id);
    }
    close();
  }
  const pending = contacts.filter((d) => d.body && !d.approved).length;
  return (
    <>
      <header>
        <nav>
          <strong>
            <span className="logo">
              <Coffee />
            </span>
            Coffeechat
          </strong>
          <button
            className="theme"
            aria-label={dark ? "Light mode" : "Dark mode"}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button className="outline" onClick={() => show("Gmail")}>
            <Mail /> {account ? "Connected" : "Gmail"}
          </button>
          <button onClick={() => show("My voice")}>
            <Feather /> My voice
          </button>
          <span className="user">{voice.sender[0]}</span>
        </nav>
      </header>
      <main>
        <div className="row heading">
          <div>
            <small>Workspace &nbsp; / &nbsp; Finance recruiting</small>
            <h1>Outreach</h1>
          </div>
          <button className="primary" onClick={() => show("Add contact")}>
            <Plus /> Add contact
          </button>
        </div>
        {storageError && (
          <p role="alert">Storage is full. Changes will be lost on reload.</p>
        )}
        <div className="grid">
          <aside>
            <div className="padded">
              <div className="row">
                <h2>
                  <Users /> Contacts
                </h2>
                <span className="count">{contacts.length}</span>
              </div>
              <label className="search">
                <Search />
                <input
                  type="search"
                  aria-label="Search contacts"
                  placeholder="Search contacts or firms"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
            </div>
            <div className="filters">
              {["All", "Review", "Approved", "New"].map((label) => (
                <button
                  key={label}
                  aria-pressed={label === filter}
                  onClick={() => setFilter(label)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="queue">
              {visible.map((d) => (
                <button
                  key={d.id}
                  className={"contact " + (d === c ? "active" : "")}
                  aria-pressed={d === c}
                  onClick={() => select(d.id)}
                >
                  <Avatar name={d.name} />
                  <span className="identity">
                    {d.name}
                    <span>{d.firm}</span>
                  </span>
                  <span
                    className={
                      "status " + (d.approved ? "green" : d.body ? "gold" : "")
                    }
                  >
                    {d.approved ? "Approved" : d.body ? "Review" : "New"}
                  </span>
                </button>
              ))}
            </div>
            {!visible.length && (
              <p className="padded">
                {contacts.length ? "No matches" : "Add your first contact."}
              </p>
            )}
            <footer>
              {pending} to review · {contacts.filter((d) => d.approved).length}{" "}
              approved
            </footer>
          </aside>
          {c ? (
            <section key={c.id}>
              <div className="row profile">
                <Avatar name={c.name} />
                <div>
                  <h2>
                    {c.name}
                    {c.demo && <span className="status">Sample</span>}
                  </h2>
                  <p>
                    {c.role} · {c.firm}
                  </p>
                </div>
                <button
                  title="Edit contact"
                  aria-label="Edit contact"
                  onClick={() => show("Edit contact")}
                >
                  <PenLine />
                </button>
              </div>
              <div className="note">
                <div className="row">
                  <b>
                    <NotebookPen /> Research note
                  </b>
                  <div className="actions">
                    {c.link && (
                      <a href={c.link} target="_blank" rel="noreferrer">
                        Profile <ArrowUpRight />
                      </a>
                    )}
                    <button disabled={busy} onClick={() => show("Research")}>
                      <Globe /> Research
                    </button>
                  </div>
                </div>
                <p>
                  {c.note ||
                    "Add a detail about their work to personalize your draft."}
                </p>
                {c.sources?.map((url, i) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">
                    Source {i + 1} <ArrowUpRight />
                  </a>
                ))}
              </div>
              <div className="mail">
                <div className="row">
                  <h2>
                    <Mail /> Email draft
                  </h2>
                  <button
                    className="outline"
                    disabled={busy}
                    onClick={() => show("Write draft")}
                  >
                    <RefreshCw /> {c.body ? "Rewrite" : "Draft"}
                  </button>
                </div>
                {account && (
                  <div className="line">
                    <span>From</span>
                    {account.email}
                  </div>
                )}
                <div className="line">
                  <span>To</span>
                  {c.email}
                </div>
                <label className="line">
                  <span>Subject</span>
                  <input
                    value={c.subject}
                    placeholder="Add a subject"
                    onChange={(e) => change({ subject: e.target.value })}
                  />
                </label>
                <textarea
                  aria-label="Email body"
                  value={c.body}
                  placeholder="Write here or click Draft"
                  onChange={(e) => change({ body: e.target.value })}
                />
              </div>
              <footer className="row">
                <p>
                  <ShieldCheck />
                  {c.approved
                    ? "Approved · Edit to reopen"
                    : "Approval never sends email"}
                </p>
                {c.approved && account ? (
                  <SaveDraft
                    contact={c}
                    account={account}
                    record={recordExport}
                  />
                ) : c.approved ? (
                  <a className="primary" href={compose(c)}>
                    Open in mail <ArrowUpRight />
                  </a>
                ) : (
                  <button
                    className="primary"
                    disabled={!ready(c)}
                    onClick={() => {
                      setFilter("All");
                      select(c.id);
                      update(approve(c));
                    }}
                  >
                    <Check /> Approve draft
                  </button>
                )}
              </footer>
            </section>
          ) : (
            <section className="empty">
              <Coffee size={38} />
              <h2>
                {contacts.length
                  ? "No contact selected"
                  : "Your queue is clear"}
              </h2>
            </section>
          )}
        </div>
        <div className="row bottom">
          <p>Saved in this browser · {ai ? "AI enabled" : "Local templates"}</p>
          {contacts.some((d) => d.demo) && (
            <button onClick={() => show("Remove samples")}>
              Remove samples
            </button>
          )}
        </div>
      </main>
      {modal && (
        <Modal title={modal} close={close}>
          {modal === "Gmail" ? (
            <Mailbox account={account} onChange={switchMailbox} />
          ) : modal === "My voice" ? (
            <form
              onSubmit={save((data) => {
                setVoice(data);
                close();
              })}
            >
              <Field name="sender" label="Your name" value={voice.sender} />
              <Field
                name="intro"
                label="How you introduce yourself"
                value={voice.intro}
              />
              <Field
                name="closing"
                label="Sign-off, without a comma"
                value={voice.closing}
              />
              <Field
                area
                name="sample"
                required={false}
                maxLength={4000}
                label="Writing samples for AI (optional)"
                value={voice.sample}
                placeholder="Paste a couple of your emails. Remove private details first."
              />
              <p>
                Templates use your intro and sign-off. AI also uses your
                examples. Changes apply to new drafts and rewrites.
              </p>
              <button className="primary">Save voice</button>
            </form>
          ) : modal === "Remove samples" || modal === "Delete contact" ? (
            <>
              <p>
                {modal === "Remove samples"
                  ? "Delete all sample contacts and their drafts?"
                  : "Delete " + c.name + " and their draft?"}{" "}
                This cannot be undone.
              </p>
              <button
                className="primary"
                onClick={() => {
                  setContacts(
                    contacts.filter((d) =>
                      modal === "Remove samples" ? !d.demo : d.id !== c.id,
                    ),
                  );
                  close();
                }}
              >
                Delete
              </button>
            </>
          ) : modal === "Research" || modal === "Write draft" ? (
            <>
              {modal === "Write draft" && (
                <>
                  <p>
                    Preview a replacement before changing your email. Replacing
                    it resets approval.
                  </p>
                  <button
                    className="outline"
                    disabled={busy}
                    onClick={() => {
                      fail("");
                      setResult(template(c, voice));
                    }}
                  >
                    Use local template
                  </button>
                </>
              )}
              {!ai ? (
                <p>
                  For AI research and drafting, set OPENAI_API_KEY in .env.local
                  and restart the dev server.
                </p>
              ) : modal === "Research" ? (
                <form onSubmit={save((fields) => run("research", fields))}>
                  <Field
                    label="Firm website domain"
                    name="domain"
                    placeholder="firm.com"
                  />
                  <p>
                    Web search shares their name, firm, title and domain with
                    OpenAI. Check the sources before saving. Then use Rewrite to
                    update the draft.
                  </p>
                  <button className="outline" disabled={busy}>
                    Search firm site
                  </button>
                </form>
              ) : (
                <>
                  <p>
                    AI drafting shares the name, firm, title, note and your
                    voice settings with OpenAI.
                  </p>
                  <button
                    className="outline"
                    disabled={busy}
                    onClick={() => run("draft", { voice, note: c.note })}
                  >
                    Write with AI
                  </button>
                </>
              )}
              {busy && <p role="status">Working…</p>}
              {result && (
                <>
                  <p className="preview">{result.body || result.note}</p>
                  {result.sources?.map((url, i) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer">
                      Source {i + 1} <ArrowUpRight />
                    </a>
                  ))}
                  <button
                    className="primary"
                    onClick={() => {
                      if (result.body)
                        change({
                          subject:
                            result.subject ||
                            c.subject ||
                            "Quick question about " + c.firm,
                          ...result,
                        });
                      else
                        change({ ...result, note: result.note.slice(0, 1200) });
                      close();
                    }}
                  >
                    {result.body ? "Use draft" : "Save note"}
                  </button>
                </>
              )}
            </>
          ) : (
            <form onSubmit={save(saveContact)}>
              {["name", "firm", "role", "email", "link", "note"].map((k, i) => (
                <Field
                  key={k}
                  name={k}
                  label={
                    [
                      "Full name",
                      "Firm",
                      "Role",
                      "Email",
                      "LinkedIn or profile URL (optional)",
                      "Research note (optional, use a full sentence)",
                    ][i]
                  }
                  area={k === "note"}
                  required={i < 4}
                  type={k === "email" ? "email" : k === "link" ? "url" : "text"}
                  pattern={k === "link" ? "https://.+" : undefined}
                  maxLength={i > 3 ? 1200 : 140}
                  value={modal === "Edit contact" ? c[k] : ""}
                />
              ))}
              <div className="row">
                {modal === "Edit contact" && (
                  <button type="button" onClick={() => show("Delete contact")}>
                    <Trash2 /> Delete
                  </button>
                )}
                <button className="primary">
                  {modal === "Edit contact" ? "Save contact" : "Create draft"}
                </button>
              </div>
            </form>
          )}
          {failure && <p role="alert">{failure}</p>}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
