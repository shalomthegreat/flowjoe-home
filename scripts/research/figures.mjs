const fig = (kind, body, cap, label) => `<figure class="r-fig"><div class="r-fig__body" role="img" aria-label="${label}">${body}</div><figcaption><b>${kind}</b> ${cap}</figcaption></figure>`;
const M = "Measured.", S = "Illustrative scenario.";
const dots = (name, on) => `<div class="r-dots"><p>${name}<strong>${on} of 24</strong></p><div>${Array.from({length: 24}, (_, i) => `<i${i < on ? ' class="on"' : ""}></i>`).join("")}</div></div>`;
const seg = (c, v, of, t) => `<span class="${c}" style="flex:${v} 1 0"><b>${v}</b>${t ? `<em>${t}</em>` : ""}</span>`;
export const handoffs = fig(M, dots("Correct limit", 24) + dots("Exact decision identifier", 17), "Each mark is one handoff. The two selected views gave the same counts. Paper I, Table 9.", "In each selected view, 24 of 24 handoffs returned the correct limit and 17 of 24 returned the exact decision identifier.");
const sched = (name, a, b, c) => `<div class="r-stack"><p>${name}</p><div class="r-bar">${seg("cur", a)}${seg("mix", b)}${seg("old", c)}</div></div>`;
export const schedules = fig("Simulated.", `<ul class="r-key"><li class="cur">All hold the final rule</li><li class="mix">Mixed</li><li class="old">All hold the earlier rule</li></ul>` + sched("Read once at the start", 90, 252, 288) + sched("Read again at handoff", 288, 252, 90), "Three roles, one rule change and all 630 valid orders of events. Everyone agrees in 378 of them under either policy. Paper II, Figure 2.", "Of 630 schedules, reading once at the start leaves 90 where all hold the final rule, 252 mixed and 288 where all hold the earlier rule. Reading again at handoff gives 288, 252 and 90.");
const isles = ["Spring Meadow", "Snowdrift Isle", "Candy Cove", "Twilight Grove"];
const route = (name) => `<div class="r-route"><p>${name}</p><ol>${isles.map((x, i) => `<li${i === 2 ? ' class="on"' : ""}><i></i>${x}</li>`).join("")}</ol></div>`;
export const islands = fig("Prepared demonstration project.", route("Game instructions") + route("Map connections"), "The first four of ten islands. The third is Candy Cove in both. Paper III, Figure 2.", "The game's instructions and the map's connections both run Spring Meadow, Snowdrift Isle, Candy Cove, Twilight Grove.");
const maps = [[1, 8, 2390], [4, 29, 3020], [16, 113, 5540], [64, 449, 15620], [256, 1793, 55943]], f = (n) => n.toLocaleString("en-US");
export const tokens = fig(M, `<ul class="r-key"><li class="old">Whole project</li><li class="cur">Selected branch</li></ul><div class="r-map">${maps.map(([, n, t]) => `<p>${f(n)} nodes</p><div><span class="old" style="--w:${(t / 55943) * 100}%"><b>${f(t)}</b></span><span class="cur" style="--w:${(2603 / 55943) * 100}%"><b>2,603</b></span></div>`).join("")}</div>`, "Tokens in each map, including its instructions. Counts exclude file contents, spreadsheet rows and the rest of the request. Paper I, Figure 2.", "As the project grows from 8 to 1,793 nodes, the whole-project map grows from 2,390 to 55,943 tokens (3,020 at 29 nodes, 5,540 at 113 and 15,620 at 449). The selected branch's map stays at 2,603.");
export const portable = fig(S, `<div class="r-trace"><div class="is-main"><small>Decision · brief.md</small><b>Allow up to 250 rows.</b><span>The approved requirement</span></div><div><small>Implementation · service.js</small><b>Import limit</b><span>The constant that sets the limit</span></div><div><small>Review · checks.md</small><b>Accept 250. Reject 251.</b><span>The check that follows from it</span></div></div>`, "One Git revision carries the brief, the constant and the checklist, with links a person or an agent can follow. Paper III, Figure 1.", "The brief sets the maximum at 250 rows. It links to the constant, which links to the written checklist. All three travel in one commit.");
const box = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`;
export const control = fig("Diagram.", `<div class="r-ctl"><div class="r-ctl__row" style="grid-template-columns:repeat(2,minmax(0,1fr))">${box("Primary harness", "Joe directs each step")}${box("Secondary harness", "A connected agent directs each step")}</div><div class="r-ctl__gate"><b>FlowJoe governs access to the project</b></div><div class="r-ctl__row">${box("Evidence", "What may the agent read?")}${box("Authority", "What may it change?")}${box("Outcome", "What actually changed?")}</div></div>`, "Either agent can decide what to do next. The workspace retains authority over its records. Paper I, Figure 1.", "Joe directs each step as primary harness. As secondary harness, Joe checks requests from the agent directing the work. In either case FlowJoe governs what the agent can read and change and records the result.");
export const release = fig(S, `<div class="r-trio">${[["Import service", "250", "last row count accepted"], ["Interface message", "250", "maximum shown"], ["Acceptance test", "251", "first row count rejected"]].map(([a, n, t]) => `<div><small>${a}</small><b>${n}</b><span>${t}</span></div>`).join("")}</div>`, "One rule, a maximum of 250 rows, asks for a different number from the test. A synthetic release from Paper II.", "Under a maximum of 250 rows, the import service accepts 250, the interface message shows 250 and the acceptance test expects 251 to be rejected.");
const cells = (name, on) => `<div class="r-dots r-dots--48"><p>${name}<strong>${on} of 48</strong></p><div>${Array.from({length: 48}, (_, i) => `<i${i < on ? ' class="on"' : ""}></i>`).join("")}</div></div>`;
export const wording = fig(M, cells("Without the instruction", 0) + cells("With the instruction", 28), "Answers naming both the correct source and the first rejected count. Two models, 12 cases, two formats. Paper II, Table 6.", "Without the instruction, 0 of 48 answers were fully correct. With it, 28 of 48 were.");
const mrg = (name, a, b) => `<div class="r-stack"><p>${name}</p><div class="r-bar">${a ? seg("cur", a) : ""}${b ? seg("mix", b) : ""}</div></div>`;
export const merges = fig(M, `<ul class="r-key"><li class="cur">Combined exactly</li><li class="mix">Sent for review</li></ul>` + mrg("Structured merge", 72, 0) + mrg("Line merge, same formatted records", 66, 6) + mrg("Line merge, record on a single line", 0, 72), "The 72 independent pairs. All nine competing pairs were referred for review in every treatment. Paper III, Figure 3.", "Of 72 independent edit pairs, the structured merge combined 72. A line merge combined 66 and sent 6 for review. With the record on a single line, all 72 went to review.");
// The series drawn as one line: a decision (amber) runs on while everything around it changes at three handoffs.
export function thread() {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, out = [];
  for (let k = 0; k < 4; k++) {
    const a = k * 250 + (k ? 9 : 0), b = (k + 1) * 250 - (k < 3 ? 9 : 0);
    for (let j = 0; j < 22; j++) {
      const y = () => 8 + j * 8.7 + (r() - 0.5) * 42 , y0 = y(), y1 = y(), y2 = y(), m = (a + b) / 2, e = b - r() * 26, st = a + r() * 26;
      out.push(`<path d="M${st.toFixed(1)} ${y0.toFixed(1)}C${(st + 50).toFixed(1)} ${y0.toFixed(1)} ${(m - 50).toFixed(1)} ${y1.toFixed(1)} ${m} ${y1.toFixed(1)}S${(e - 50).toFixed(1)} ${y2.toFixed(1)} ${e.toFixed(1)} ${y2.toFixed(1)}" opacity="${(0.35 + r() * 0.65).toFixed(2)}"/>`);
    }
  }
  return `<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><g class="strands">${out.join("")}</g><path class="line" d="M0 118C70 118 170 84 250 84S420 116 500 116S680 76 750 76S920 104 1000 104"/></svg>`;
}

// These three figures explain the proposed methods. Measured results remain in the papers.
const diagram = (content) => `<svg viewBox="0 0 420 320" width="100%" aria-hidden="true" fill="#e9edf1" font-family="inherit" font-size="17" text-anchor="middle">${content}</svg>`;
const lines = (d, stroke = "#7292ac") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const point = (x, y, color = "#85c9ff") => `<circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`;
const label = (x, y, title, note) => `<text x="${x}" y="${y}" fill="#f4f5f7" font-family="var(--font-serif)" font-size="21">${title}</text><text x="${x}" y="${y + 24}" fill="#bdc7d1" font-size="16">${note}</text>`;
const amber = "#ffb166";

export const projectMemory = fig("Persistence.", diagram(`
  ${label(90,25,"Research","What did we learn?")}
  ${label(313,25,"Earlier attempts","What did we rule out?")}
  ${lines("M90 67 V76 Q90 90 104 90 H149 Q163 90 163 104 V113 M313 67 V76 Q313 90 299 90 H177 Q163 90 163 104")}
  ${point(90,67)}${point(313,67)}${point(163,113,amber)}
  ${label(163,143,"A choice and its reasons","Which conditions mattered?")}
  ${lines("M163 186 V236 M156 229 L163 236 170 229",amber)}
  ${label(163,266,"Work and outcomes","What happened in practice?")}
  ${lines("M293 268 H368 Q397 268 397 239 V120 Q397 90 367 90 H348 M356 83 L348 90 356 97",amber)}
  <text x="382" y="184" fill="${amber}" font-size="16" transform="rotate(-90 382 184)">New evidence</text>
`), "An outcome becomes evidence for further work. A person can retrace the reasoning. An agent can use those connections to find relevant sources, subject to access checks.", "Research and earlier attempts inform a choice. The outcome of acting on it becomes evidence that can change the next inquiry.");

export const sharedUnderstanding = fig("Collaboration.", diagram(`
  ${label(99,28,"Contributor A","Own sources and agent")}
  ${label(321,28,"Contributor B","Own sources and agent")}
  ${lines("M99 71 V118 M92 78 L99 71 106 78 M92 111 L99 118 106 111 M321 71 V118 M314 78 L321 71 328 78 M314 111 L321 118 328 111")}
  <rect x="14" y="130" width="392" height="79" rx="8" fill="#ffb166" fill-opacity=".06" stroke="${amber}"/>
  ${label(210,163,"Shared project record","Findings, decisions and revisions")}
  ${lines("M210 209 V238 H64 V253 M210 238 H356 V253 M210 238 V253",amber)}
  ${point(64,253,amber)}${point(210,253,amber)}${point(356,253,amber)}
  <text x="64" y="280">Do we</text><text x="64" y="301">agree?</text>
  <text x="210" y="280">Is the decision</text><text x="210" y="301">current?</text>
  <text x="356" y="280">Does the</text><text x="356" y="301">work meet it?</text>
`), "Contributors can compare findings and revisit the same record within their permissions. Their agents need no direct connection to one another. Each review question requires separate evidence.", "Two contributors using separate agents consult a shared project record. Review distinguishes agreement, current information and whether the work satisfies the decision.");

const arrangement = (offset) => `<g transform="translate(${offset} 0)">
  ${lines("M88 97 V118 H25 V137 M88 118 H151 V137")}
  ${point(88,97,amber)}${point(25,137)}${point(151,137)}
  <text x="88" y="80" fill="${amber}">Finding</text>
  <text x="25" y="161" fill="#9ad3ff" font-size="16">Source</text><text x="151" y="161" fill="#9ad3ff" font-size="16">Note</text>
</g>`;
export const portableKnowledge = fig("Portability.", diagram(`
  <text x="98" y="29" font-family="var(--font-serif)" font-size="21">Original workspace</text>
  <text x="322" y="29" font-family="var(--font-serif)" font-size="21">Receiving tool</text>
  ${arrangement(10)}${arrangement(234)}
  ${lines("M98 182 V205 L98 212 M322 212 V182 M315 189 L322 182 329 189",amber)}
  <rect x="14" y="212" width="392" height="87" rx="8" fill="#ffb166" fill-opacity=".06" stroke="${amber}"/>
  ${label(210,247,"One Smart Repo revision","Files, notes, order, layout and links")}
`), "The proposed method preserves relationships with the files they explain. A compatible reader can reconstruct selected relationships. The receiving workspace determines what anyone may do next.", "A finding stays connected to its source and an annotation. A Smart Repo stores the relationships with the files so a receiving tool can recover them.");
