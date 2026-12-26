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
export const booking = fig(S, `<div class="r-trace"><div class="is-main"><small>Approved decision</small><b>Last appointment at noon.</b><span>Allow one hour per appointment.</span></div><div><small>Evidence</small><b>Saturday roster</b><span>Shift ends at 1 p.m.</span></div><div class="is-pending"><small>Proposal</small><b>Extend bookings to 2 p.m.</b><span>Approval pending.</span></div></div>`, "Site 1, Decisions, Saturday bookings. A synthetic case from Paper I, §3.6.", "Decision B7, approved: last appointment at noon. It rests on evidence S4, a Saturday roster whose shift ends at 1 p.m. Proposal, extending bookings to 2 p.m., is still pending.");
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

// The paper pages follow the Saturday bookings case.
export const saturdayTeam = fig("A team review.", `<div class="r-trace">
  <div class="is-main"><small>Saturday bookings · Revised decision</small><b>The team approves later appointments.</b><span>A longer shift now covers the afternoon.</span></div>
  <div><small>Engineer’s view</small><b>Service updated</b><span>The system accepts afternoon bookings.</span></div>
  <div class="is-pending"><small>Designer’s view</small><b>Screen still shows noon</b><span>Customers cannot select the new times.</span></div>
</div>`, "Following the revised decision to both assignments shows exactly which screen needs attention before launch.", "After a longer shift is approved, the service accepts afternoon bookings but the screen still stops at noon. Reviewing each assignment against the same decision reveals the mismatch.");
export const saturdayCopy = fig("A new maintainer.", `<div class="r-trace">
  <div class="is-main"><small>Saturday bookings · Git checkout</small><b>“Why did the booking hours change?”</b><span>The maintainer follows a link from the code to the approved decision.</span></div>
  <div><small>What changed</small><b>Booking code and screen</b><span>Both now offer afternoon appointments.</span></div>
  <div><small>Why it changed</small><b>A longer shift</b><span>The decision links to the revised staffing plan.</span></div>
</div>`, "A compatible tool can reopen the reasoning from the same revision as the work. The new workspace decides who may change it.", "The repository links the updated booking code and screen to the decision and the staffing plan. The receiving workspace sets its own permissions.");

// Examples on the overview illustrate the methods. The individual papers retain their own worked cases.
export const projectMemory = fig(S, `<div class="r-trace">
  <div class="is-main"><small>Community transport · Research</small><b>What if I can get there but can’t get home?</b><span>Riders hesitate to book a trip without knowing they can return.</span></div>
  <div><small>Design decision</small><b>Confirm both journeys together.</b><span>The booking policy links to the interviews that explain it.</span></div>
  <div><small>A year later</small><b>The researcher has left.</b><span>A new designer follows the link before changing the booking process.</span></div>
</div>`, "The designer can change the screen while preserving the commitment that riders relied on.", "Illustration. Rider interviews explain why the service confirms both journeys together. After the researcher leaves, a designer can trace the booking policy back to those interviews.");

export const sharedUnderstanding = fig(S, `<div class="r-trace">
  <div class="is-main"><small>Community transport · Launch</small><b>Both teams promise a fixed return time.</b><span>The booking screen and the call center script agree. Both reflect the original timetable.</span></div>
  <div><small>Revised policy</small><b>Guarantee the ride home within a pickup window.</b><span>The team can reserve a seat but can no longer promise an exact time.</span></div>
  <div><small>Review</small><b>Check what riders actually receive.</b><span>Revisit the screen and script, then verify that the return seat is reserved.</span></div>
</div>`, "The original commitment still holds. The time riders can expect has changed.", "Illustration. Two teams promise a fixed return time after the policy changed to a pickup window. Reviewers must check the wording and whether a return seat is actually reserved.");

export const portableKnowledge = fig(S, `<div class="r-trace">
  <div class="is-main"><small>Community transport · New operator</small><b>Which part of the promise can we change?</b><span>The new operator uses different planning software. Two versions of the timetable survive.</span></div>
  <div><small>What travels</small><b>The evidence behind the policy</b><span>A note links the rider research, the revised timetable and the approved wording.</span></div>
  <div><small>What a compatible reader could show</small><b>Why the return seat matters</b><span>The operator can trace the guarantee to the interviews and the pickup window to the later revision.</span></div>
</div>`, "The record explains the decision. The new operator must establish who can authorize a change.", "Illustration. A new operator could use a compatible reader to distinguish the original guarantee of a return seat from the later change to pickup times. A past approval grants no new permission.");
