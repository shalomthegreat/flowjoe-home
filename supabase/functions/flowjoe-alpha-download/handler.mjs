// Personal alpha codes unlock website downloads. The verifier can record an accepted code, without reading invite details.
const ORIGIN = "https://flowjoe.app";
const encoder = new TextEncoder();
export function createAlphaDownloadHandler({redeem} = {}) {
  return async function handle(request) {
    const headers = {"Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin"};
    if (request.headers.get("Origin") === ORIGIN) {
      headers["Access-Control-Allow-Origin"] = ORIGIN;
      headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "content-type";
    } else return new Response(JSON.stringify({error: "origin_not_allowed"}), {status: 403, headers});
    const reply = (status, body) => new Response(JSON.stringify(body), {status, headers});
    if (request.method === "OPTIONS") return new Response(null, {status: 204, headers});
    if (request.method !== "POST") return reply(405, {error: "method_not_allowed"});
    if (typeof redeem !== "function") return reply(503, {error: "unavailable"});
    if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") return reply(415, {error: "invalid_request"});
    let body;
    try {
      const raw = await request.text();
      if (raw.length > 512) return reply(400, {error: "invalid_request"});
      body = JSON.parse(raw);
    } catch (_) {
      return reply(400, {error: "invalid_request"});
    }
    if (typeof body?.code !== "string" || body.code.length > 128) return reply(400, {error: "invalid_request"});
    const code = body.code.trim().toLowerCase();
    if (!/^fj-(?:[a-z]{2,12}-[2-9a-hj-np-z]{5}-[2-9a-hj-np-z]{5}|alpha-(?:[a-f0-9]{8}-){3}[a-f0-9]{8})$/.test(code)) return reply(403, {error:"invalid_code"});
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(code)));
    const supplied = Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
    try {
      const accepted = await redeem(supplied);
      if (accepted === true) return reply(200, {ok:true});
      if (accepted === false) return reply(403, {error:"invalid_code"});
    } catch {
      // Do not disclose provider details or the code.
    }
    return reply(503, {error:"unavailable"});
  };
}
