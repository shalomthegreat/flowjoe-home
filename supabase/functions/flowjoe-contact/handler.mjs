// Website contact form: sends one visitor message to support, with replies going to the visitor.
// Uses the same Cloudflare email sender as account mail. Addresses and messages are never logged or stored.
const ORIGIN = "https://flowjoe.app";
const SUPPORT = "support@flowjoe.app";
const SENDER = "FlowJoe <noreply@flowjoe.app>";
const SUBJECTS = {alpha: "Alpha code request", partnership: "Partnership enquiry", shalom: "For Shalom: website message", daniel: "For Daniel: website message", general: "Website message"};
const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;
const esc = (value) => value.replace(/[&<>"']/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);

export function createContactHandler({accountId, token, fetchImpl = globalThis.fetch} = {}) {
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
    if (!accountId || !token) return reply(503, {error: "unavailable"});
    try {
      const response = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`, {
        method: "POST",
        headers: {Authorization: `Bearer ${token}`, "Content-Type": "application/json"},
        body: JSON.stringify({from: SENDER, to: [SUPPORT], reply_to: email, subject: `${SUBJECTS[body.topic]} from ${email}`, text: `From: ${email}\n\n${message}`, html: `<p>From: ${esc(email)}</p><p style="white-space:pre-wrap">${esc(message)}</p>`}),
        redirect: "error",
        signal: AbortSignal.timeout(8000)
      });
      const result = await response.json();
      const accepted = [...(result?.result?.delivered ?? []), ...(result?.result?.queued ?? [])].some((to) => to.toLowerCase() === SUPPORT);
      return response.ok && result.success === true && accepted ? reply(200, {ok: true}) : reply(502, {error: "not_sent"});
    } catch {
      return reply(502, {error: "not_sent"});
    }
  };
}
