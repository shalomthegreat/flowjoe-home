import test from "node:test";
import assert from "node:assert/strict";
import {createContactHandler} from "../supabase/functions/flowjoe-contact/handler.mjs";
const good = {topic: "partnership", email: "ana@example.com", message: "A workshop <b>idea</b>", website: "", check: "pass"};
const post = (body, origin = "https://flowjoe.app", forwarded = "203.0.113.9, 10.0.0.1") => new Request("https://example.supabase.co/functions/v1/flowjoe-contact", {method: "POST", headers: {Origin: origin, "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": forwarded}, body: JSON.stringify(body)});
const SETTINGS = {accountId: "a", token: "t", turnstileSecret: "s", databaseUrl: "https://db.example", databaseKey: "k"};
function setup({verify = {success: true, hostname: "flowjoe.app"}, slot = true, slotStatus = 200, mail = {success: true, result: {queued: ["support@flowjoe.app"]}}, mailStatus = 200} = {}) {
  const sent = [],
    calls = [];
  const fetchImpl = async (url, options) => {
    const body = JSON.parse(options.body);
    calls.push({url, body});
    if (url.includes("siteverify")) return Response.json(verify);
    if (url.includes("/rpc/")) return Response.json(slot, {status: slotStatus});
    sent.push(body);
    return Response.json(mail, {status: mailStatus});
  };
  return {sent, calls, handle: createContactHandler({...SETTINGS, fetchImpl})};
}
test("sends to support with replies going to the visitor", async () => {
  const {sent, handle} = setup();
  assert.equal((await handle(post(good))).status, 200);
  assert.deepEqual(sent[0].to, ["support@flowjoe.app"]);
  assert.equal(sent[0].reply_to, "ana@example.com");
  assert.match(sent[0].html, /&lt;b&gt;/);
});
test("refuses other sites and bad input without sending", async () => {
  const {calls, handle} = setup();
  assert.equal((await handle(post(good, "https://other.example"))).status, 403);
  for (const bad of [{email: "a@b.co\nBcc: x@y.z"}, {email: "nope"}, {message: "  "}, {message: "x".repeat(4001)}, {topic: "constructor"}]) assert.equal((await handle(post({...good, ...bad}))).status, 400);
  assert.equal(calls.length, 0);
});
test("a filled hidden field is dropped", async () => {
  const {calls, handle} = setup();
  assert.equal((await handle(post({...good, website: "spam"}))).status, 200);
  assert.equal(calls.length, 0);
});
test("a missing, failed or borrowed spam check sends nothing and takes no slot", async () => {
  const missing = setup();
  assert.equal((await missing.handle(post({...good, check: undefined}))).status, 403);
  assert.equal(missing.calls.length, 0);
  for (const verify of [{success: false}, {success: true, hostname: "other.example"}]) {
    const {calls, handle} = setup({verify});
    assert.equal((await handle(post(good))).status, 403);
    assert.equal(calls.length, 1);
  }
});
test("a reached limit sends nothing, and the visitor's address is never passed on", async () => {
  const {sent, calls, handle} = setup({slot: false});
  assert.equal((await handle(post(good))).status, 429);
  assert.equal(sent.length, 0);
  assert.match(calls[1].body.p_visitor, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(calls), /203\.0\.113\.9/);
});
test("a made-up forwarding address doesn't get a fresh allowance", async () => {
  const {calls, handle} = setup();
  for (const fake of ["198.51.100.1", "198.51.100.2"]) await handle(post(good, undefined, fake));
  const visitors = calls.filter(({url}) => url.includes("/rpc/")).map(({body}) => body.p_visitor);
  assert.equal(visitors.length, 2);
  assert.equal(visitors[0], visitors[1]);
});
test("nothing is sent when the limits can't be read or a setting is missing", async () => {
  const broken = setup({slot: {message: "down"}, slotStatus: 500});
  assert.equal((await broken.handle(post(good))).status, 502);
  assert.equal(broken.sent.length, 0);
  for (const key of Object.keys(SETTINGS)) assert.equal((await createContactHandler({...SETTINGS, [key]: undefined, fetchImpl: () => assert.fail("no request expected")})(post(good))).status, 503);
});
test("never reports success when the mail was not accepted", async () => {
  assert.equal((await setup({mail: {success: true, result: {permanent_bounces: ["support@flowjoe.app"]}}}).handle(post(good))).status, 502);
  assert.equal((await setup({mail: {success: false}, mailStatus: 500}).handle(post(good))).status, 502);
});
