// The only public copy of the legal texts: everything else links here. Renders them from the app repository's approved texts, inside the site's own header and footer.
// Usage: node scripts/build-legal-pages.mjs <flow-joe>/docs/IMPLEMENTATION/legal
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(process.argv[2] || "");
const PAGES = [
  {slug: "terms", file: "TERMS_OF_SERVICE.md", title: "Terms of Service", description: "The terms for using the FlowJoe app, account and online services."},
  {slug: "privacy", file: "PRIVACY_POLICY.md", title: "Privacy Policy", description: "What FlowJoe collects, why, and who helps process it."},
  {slug: "refunds", file: "REFUND_POLICY.md", title: "Refund Policy", description: "Refunds and cancellation for FlowJoe plans, Passes and Call Packs."},
  {slug: "acceptable-use", file: "ACCEPTABLE_USE_POLICY.md", title: "Acceptable Use Policy", description: "What shared Flows and sharing addresses may not be used for."},
  {slug: "partner-terms", file: "PARTNER_TERMS.md", title: "Partner Terms", description: "The terms for referring people to FlowJoe and earning commissions."}
];

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
function href(target) {
  const page = PAGES.find(({file}) => file === target);
  if (page) return `/${page.slug}/`;
  if (target.startsWith("https://flowjoe.app/")) return target.slice("https://flowjoe.app".length);
  if (/^https:\/\//.test(target)) return target;
  throw Error("Unexpected link " + target);
}
// Email addresses stay plain text, so a click never opens a mail program.
const inline = (text) => escape(text)
  .replace(/\[([^\]]+)\]\(mailto:[^)]+\)/g, "$1")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => `<a href="${href(target)}">${label}</a>`)
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/`([^`]+)`/g, "<code>$1</code>");

function render(markdown) {
  return markdown.trim().replace(/^(#{1,3} .+)\n(?!\n)/gm, "$1\n\n").split(/\n{2,}/).map((block) => {
    const lines = block.split("\n");
    const heading = /^(#{1,3}) (.+)$/.exec(block);
    if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
    if (lines.every((line) => /^[-*] /.test(line))) return `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join("")}</ul>`;
    if (lines[0].startsWith("|")) {
      const cells = (line) => line.slice(1, -1).split("|").map((cell) => inline(cell.trim()));
      const head = cells(lines[0]);
      const rows = lines.slice(2).map((line) => `<tr>${cells(line).map((cell, i) => `<td data-label="${head[i]}">${cell}</td>`).join("")}</tr>`);
      return `<table><thead><tr>${head.map((cell) => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
    }
    if (/^([#|>]|[-*] |\d+\. )/m.test(block)) throw Error("Unsupported text: " + block.slice(0, 80));
    return `<p>${inline(lines.join(" "))}</p>`;
  }).join("\n        ");
}

const shell = fs.readFileSync(path.join(root, "partners/index.html"), "utf8");
for (const {slug, file, title, description} of PAGES) {
  const name = `FlowJoe ${title}`;
  const html = shell
    .replace(/<title>.*?<\/title>/, `<title>${name}</title>`)
    .replace(/(<meta (?:name|property)="(?:twitter|og):title" content=")[^"]*/g, `$1${name}`)
    .replace(/(<meta (?:name|property)="(?:(?:twitter|og):)?description" content=")[^"]*/g, `$1${description}`)
    .replaceAll("https://flowjoe.app/partners/", `https://flowjoe.app/${slug}/`)
    // The partner terms stay out of search results as long as the Partners page does.
    .replace(/\s*<!-- Remove noindex[^>]*-->\s*<meta name="robots" content="noindex" \/>/, (tag) => (slug === "partner-terms" ? tag : ""))
    .replace("/css/partners.css", "/css/legal.css")
    .replace(/\s*<link rel="stylesheet" href="\/css\/alpha-download\.css" \/>/, "")
    .replace('<a href="/partners/" aria-current="page">', '<a href="/partners/">')
    .replace(new RegExp(`(footer__legal[\\s\\S]*?<a href="/${slug}/")>`), '$1 aria-current="page">')
    .replace(/<main id="main-content">[\s\S]*<\/main>/, () => `<main id="main-content">
      <article class="container legal">
        ${render(fs.readFileSync(path.join(source, file), "utf8"))}
      </article>
    </main>`);
  fs.mkdirSync(path.join(root, slug), {recursive: true});
  fs.writeFileSync(path.join(root, slug, "index.html"), html);
}
