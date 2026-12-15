// Local preview of the site:   node scripts/preview-server.mjs [port]
// The contact form runs the real handler here, but nothing is emailed: the message is accepted and discarded.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {createContactHandler} from "../supabase/functions/flowjoe-contact/handler.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.argv[2] || 8782);
const TYPES = {".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".json": "application/json"};
// Cloudflare's public always-pass test key stands in for the spam check, and the limits are not counted.
const answers = async (url) => Response.json(url.includes("siteverify") ? {success: true, hostname: "flowjoe.app"} : url.includes("/rpc/") ? true : {success: true, result: {queued: ["support@flowjoe.app"]}});
const contact = createContactHandler({accountId: "preview", token: "preview", turnstileSecret: "preview", databaseUrl: "http://preview", databaseKey: "preview", fetchImpl: answers});
http
  .createServer(async (req, res) => {
    try {
      const {pathname} = new URL(req.url, "http://127.0.0.1");
      if (pathname === "/preview-contact") {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const answer = await contact(new Request("http://127.0.0.1/", {method: "POST", headers: {Origin: "https://flowjoe.app"}, body: Buffer.concat(chunks)}));
        res.writeHead(answer.status, {"Content-Type": "application/json"});
        return res.end(await answer.text());
      }
      let file = path.join(root, decodeURIComponent(pathname));
      if (file !== root && !file.startsWith(root + path.sep)) throw Error();
      if (fs.statSync(file).isDirectory()) {
        if (!pathname.endsWith("/")) return res.writeHead(301, {Location: pathname + "/"}).end();
        file = path.join(file, "index.html");
      }
      let body = fs.readFileSync(file);
      if (pathname === "/js/contact.js") body = body.toString().replace(/https:[^"]+\/flowjoe-contact/, "/preview-contact").replace(/const CHECK_KEY = "[^"]+"/, 'const CHECK_KEY = "1x00000000000000000000AA"');
      res.writeHead(200, {"Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store"});
      res.end(body);
    } catch {
      res.writeHead(404, {"Content-Type": "text/plain"}).end("Not found");
    }
  })
  .listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}/`));
