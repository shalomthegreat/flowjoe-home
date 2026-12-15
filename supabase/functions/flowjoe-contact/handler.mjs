// Website contact form: sends one visitor message to support, with replies going to the visitor.
// Uses the same Cloudflare email sender as account mail. Addresses and messages are never logged or stored.
// Every message must pass Cloudflare Turnstile, then take a slot under the sending limits (supabase/contact/limits.sql).
// If either check can't be made, nothing is sent.
const ORIGIN = "https://flowjoe.app";
const SUPPORT = "support@flowjoe.app";
const SENDER = "FlowJoe <noreply@flowjoe.app>";
const SUBJECTS = {alpha: "Alpha code request", partnership: "Partnership enquiry", general: "Website message"};
const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;
const esc = (value) => value.replace(/[&<>"']/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);

const hex = (buffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");

export function createContactHandler({accountId, token, turnstileSecret, databaseUrl, databaseKey, fetchImpl = globalThis.fetch} = {}) {
  const post = (url, body, headers = {}) => fetchImpl(url, {method: "POST", headers: {"Content-Type": "application/json", ...headers}, body: JSON.stringify(body), redirect: "error", signal: AbortSignal.timeout(8000)});
  async function isPerson(response) {
    const result = await (await post("https://challenges.cloudflare.com/turnstile/v0/siteverify", {secret: turnstileSecret, response})).json();
    return result?.success === true && result.hostname === new URL(ORIGIN).hostname;
  }
  async function takeSlot(address) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(turnstileSecret), {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
    const visitor = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(address)));
    const response = await post(`${databaseUrl}/rest/v1/rpc/fj_contact_v1_take`, {p_visitor: visitor}, {apikey: databaseKey, Authorization: `Bearer ${databaseKey}`});
    const taken = await response.json();
    if (!response.ok || typeof taken !== "boolean") throw Error("CONTACT_LIMIT_UNAVAILABLE");
    return taken;
  }
  return async function handle(request) {
    const headers = {"Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin"};
    const reply = (status, body) => new Response(JSON.stringify(body), {status, headers});
    if (request.headers.get("Origin") !== ORIGIN) return reply(403, {error: "origin_not_allowed"});
    Object.assign(headers, {"Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type"});
    if (request.method === "OPTIONS") return new Response(null, {status: 204, headers});
    if (request.method !== "POST") return reply(405, {error: "method_not_allowed"});
    let body;
    try {
      const raw = await request.text();
      if (raw.length > 30000) return reply(400, {error: "invalid_request"});
      body = JSON.parse(raw);
    } catch {
      return reply(400, {error: "invalid_request"});
    }
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!Object.hasOwn(SUBJECTS, body?.topic) || email.length > 254 || !EMAIL.test(email) || !message || message.length > 4000) return reply(400, {error: "invalid_request"});
    // Hidden field: people never see it, so a filled one is a bot. Answer as if sent.
    if (body.website) return reply(200, {ok: true});
    if (!accountId || !token || !turnstileSecret || !databaseUrl || !databaseKey) return reply(503, {error: "unavailable"});
    if (typeof body.check !== "string" || !body.check || body.check.length > 2048) return reply(403, {error: "check_failed"});
    try {
      if (!(await isPerson(body.check))) return reply(403, {error: "check_failed"});
      // Set by the platform to the connecting address. x-forwarded-for keeps whatever the caller sent, so it can be faked.
      const address = request.headers.get("cf-connecting-ip")?.trim() || "unknown";
      if (!(await takeSlot(address))) return reply(429, {error: "limit_reached"});
      const response = await post(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`,
        {from: SENDER, to: [SUPPORT], reply_to: email, subject: `${SUBJECTS[body.topic]} from ${email}`, text: `From: ${email}\n\n${message}`, html: `<p>From: ${esc(email)}</p><p style="white-space:pre-wrap">${esc(message)}</p>`},
        {Authorization: `Bearer ${token}`}
      );
      const result = await response.json();
      const accepted = [...(result?.result?.delivered ?? []), ...(result?.result?.queued ?? [])].some((to) => to.toLowerCase() === SUPPORT);
      return response.ok && result.success === true && accepted ? reply(200, {ok: true}) : reply(502, {error: "not_sent"});
    } catch {
      return reply(502, {error: "not_sent"});
    }
  };
}
