import { test } from "node:test";
import assert from "node:assert/strict";
import { approve, examples, edit } from "../src/workflow.js";
import { createGmailDraft, encodeMessage } from "../src/gmail.js";

const draft = approve({
  ...examples()[0],
  subject: "Quick chat? ✨ ".repeat(10),
  body: "Hi Māya,\n\nThank you! ☕",
});
test("MIME preserves one recipient, a folded UTF-8 subject and the approved body", () => {
  const [headers, body] = Buffer.from(encodeMessage(draft), "base64url")
    .toString()
    .split("\r\n\r\n");
  assert.equal(headers.split("\r\n")[0], "To: maya@example.com");
  const decoded = [...headers.matchAll(/=\?UTF-8\?B\?([^?]+)\?=/g)]
    .map((m) => Buffer.from(m[1], "base64").toString())
    .join("");
  assert.equal(decoded, draft.subject);
  assert.equal(
    Buffer.from(body, "base64").toString().replaceAll("\r\n", "\n"),
    draft.body,
  );
});
test("rejects unapproved changes, multiple recipients and header injection", () => {
  assert.throws(() => encodeMessage(edit(draft, { body: "changed" })));
  for (const email of [
    "a@example.com,b@example.com",
    "a@example.com\r\nBcc: b@example.com",
  ])
    assert.throws(() => encodeMessage({ ...draft, email }));
  assert.throws(() =>
    encodeMessage({ ...draft, subject: "Hello\r\nBcc: b@example.com" }),
  );
});
test("expired authorization does not export and uncertain saves never auto-retry", async () => {
  let count = 0;
  const request = async () => {
    count++;
    throw Error("offline");
  };
  await assert.rejects(
    createGmailDraft(draft, { expires: 0 }, request),
    /Reconnect/,
  );
  assert.equal(count, 0);
  await assert.rejects(
    createGmailDraft(draft, { expires: Date.now() + 10000 }, request),
    /Check Gmail/,
  );
  assert.equal(count, 1);
});
