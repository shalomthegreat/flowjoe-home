import test from "node:test";
import assert from "node:assert/strict";
import {createContactHandler} from "../supabase/functions/flowjoe-contact/handler.mjs";
const good = {topic: "partnership", email: "ana@example.com", message: "A workshop <b>idea</b>", website: ""};
const post = (body, origin = "https://flowjoe.app") => new Request("https://example.supabase.co/functions/v1/flowjoe-contact", {method: "POST", headers: {Origin: origin}, body: JSON.stringify(body)});
function setup(result = {success: true, result: {queued: ["support@flowjoe.app"]}}, status = 200) {
  const sent = [];
  return {sent, handle: createContactHandler({accountId: "a", token: "t", fetchImpl: async (_, options) => (sent.push(JSON.parse(options.body)), Response.json(result, {status}))})};
}
test("sends to support with replies going to the visitor", async () => {
  const {sent, handle} = setup();
  assert.equal((await handle(post(good))).status, 200);
  assert.deepEqual(sent[0].to, ["support@flowjoe.app"]);
  assert.equal(sent[0].reply_to, "ana@example.com");
  assert.match(sent[0].html, /&lt;b&gt;/);
});
test("messages for Shalom and Daniel reach support with the name in the subject", async () => {
  const {sent, handle} = setup();
  for (const topic of ["shalom", "daniel"]) assert.equal((await handle(post({...good, topic}))).status, 200);
  assert.deepEqual(sent.map((mail) => mail.to[0]), ["support@flowjoe.app", "support@flowjoe.app"]);
  assert.deepEqual(sent.map((mail) => mail.subject), ["For Shalom: website message from ana@example.com", "For Daniel: website message from ana@example.com"]);
});
test("refuses other sites and bad input without sending", async () => {
  const {sent, handle} = setup();
  assert.equal((await handle(post(good, "https://other.example"))).status, 403);
  for (const bad of [{email: "a@b.co\nBcc: x@y.z"}, {email: "nope"}, {message: "  "}, {message: "x".repeat(4001)}, {topic: "constructor"}]) assert.equal((await handle(post({...good, ...bad}))).status, 400);
  assert.equal(sent.length, 0);
});
test("a filled hidden field is dropped", async () => {
  const {sent, handle} = setup();
  assert.equal((await handle(post({...good, website: "spam"}))).status, 200);
  assert.equal(sent.length, 0);
});
test("never reports success when the mail was not accepted", async () => {
  assert.equal((await setup({success: true, result: {permanent_bounces: ["support@flowjoe.app"]}}).handle(post(good))).status, 502);
  assert.equal((await setup({success: false}, 500).handle(post(good))).status, 502);
  assert.equal((await createContactHandler({})(post(good))).status, 503);
});
