import { test } from "node:test";
import assert from "node:assert/strict";
import {
  approve,
  compose,
  edit,
  examples,
  defaultVoice,
  template,
} from "../src/workflow.js";
import { generate } from "../server/agents.js";

const [sample] = examples();
test("only the reviewed version can open in mail", () => {
  assert.throws(() => compose(sample));
  assert.throws(() => approve({ ...sample, body: " " }));
  const reviewed = approve({ ...sample, subject: "Hi &bcc=test@example.com" });
  const link = new URL(compose(reviewed));
  assert.deepEqual([...link.searchParams.keys()], ["subject", "body"]);
  for (const field of ["email", "body", "subject", "note"])
    assert.throws(() => compose(edit(reviewed, { [field]: "changed" })));
});
test("template respects voice and keeps raw search text out of messages", () => {
  const draft = template(
    { ...sample, sources: ["https://firm.example"] },
    { ...defaultVoice, sender: "Jo", closing: "Cheers" },
  );
  assert.ok(draft.body.endsWith("Cheers,\nJo"));
  assert.ok(!draft.body.includes(sample.note));
});
const mock = (url) => async (_url, options) => {
  const payload = JSON.parse(options.body);
  assert.equal(payload.store, false);
  assert.equal(payload.input.includes(sample.email), false);
  return {
    ok: true,
    json: async () => ({
      status: "completed",
      output: [
        {
          type: "message",
          content: [
            {
              type: "output_text",
              text: "Result",
              annotations: [{ type: "url_citation", url }],
            },
          ],
        },
      ],
    }),
  };
};
test("firm research requires an on-domain citation and excludes LinkedIn", async () => {
  const input = { ...sample, domain: "firm.example" };
  const url = "https://team.firm.example/bio";
  assert.deepEqual((await generate("research", input, {}, mock(url))).sources, [
    url,
  ]);
  await assert.rejects(
    generate("research", input, {}, mock("https://fakefirm.example")),
    /No cited/,
  );
  await assert.rejects(
    generate(
      "research",
      { ...input, domain: "www.linkedin.com" },
      {},
      mock(url),
    ),
    /Check all/,
  );
});
test("draft agent returns only message text", async () => {
  assert.deepEqual(
    await generate("draft", { ...sample, voice: defaultVoice }, {}, mock("")),
    { body: "Result" },
  );
});
