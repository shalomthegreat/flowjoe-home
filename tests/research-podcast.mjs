// Real playback/seek and responsive checks. Run using an existing Playwright
// installation: PLAYWRIGHT_MODULE=/path/to/playwright node tests/research-podcast.mjs
// Optional PODCAST_TEST_URL verifies the exact public page instead of loopback.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = fileURLToPath(new URL("../", import.meta.url));
const types = {".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".m4a":"audio/mp4", ".svg":"image/svg+xml", ".png":"image/png", ".ico":"image/x-icon"};
const fileName = "flowjoe-notebooklm-deep-dive-2026-12.m4a";
const server = createServer((req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const file0 = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (!file0.startsWith(root) && file0 !== root.slice(0, -1)) throw Error();
    const file = statSync(file0).isDirectory() ? path.join(file0, "index.html") : file0;
    const size = statSync(file).size;
    const headers = {"Content-Type": types[path.extname(file)] || "application/octet-stream", "Accept-Ranges": "bytes"};
    const match = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (match) {
      const start = Number(match[1]), end = Math.min(size - 1, match[2] ? Number(match[2]) : size - 1);
      if (start > end) return res.writeHead(416, {"Content-Range": "bytes */" + size}).end();
      res.writeHead(206, {...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1});
      createReadStream(file, {start, end}).pipe(res);
    } else {
      res.writeHead(200, {...headers, "Content-Length": size});
      createReadStream(file).pipe(res);
    }
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const url = process.env.PODCAST_TEST_URL || "http://127.0.0.1:" + server.address().port + "/research/";
let browser;
const getAudio = (page) => page.locator(".r-podcast audio");
const getPlay = (page) => page.locator("[data-podcast-play]");
const getSeek = (page) => page.locator("[data-podcast-seek]");
const getSpeed = (page) => page.locator("[data-podcast-speed]");
const getMute = (page) => page.locator("[data-podcast-mute]");
async function open(width, extra = {}) {
  const context = await browser.newContext({viewport:{width,height:844}, isMobile:width<500, hasTouch:width<500, deviceScaleFactor:1, ...extra});
  const page = await context.newPage(), requests = [], responses = [], errors = [];
  page.on("request", r => { if (r.url().includes(fileName)) requests.push(r.headers().range || "full"); });
  page.on("response", r => { if (r.url().includes(fileName)) responses.push(r.status()); });
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(url, {waitUntil:"domcontentloaded", timeout:30000});
  return {context,page,requests,responses,errors};
}
async function layout(page, width) {
  await page.locator("[data-podcast-controls]").waitFor({state:"visible"});
  const rect = await page.evaluate(() => {
    const card = document.querySelector(".r-podcast"), player = card.querySelector("[data-podcast-controls]"), a = card.querySelector("audio");
    const box = card.getBoundingClientRect(), p = player.getBoundingClientRect();
    const clipped = [...player.querySelectorAll("button,input,select")].some(el => {const b=el.getBoundingClientRect();return b.left<p.left-.5||b.right>p.right+.5});
    return {left:box.left,right:box.right,playerLeft:p.left,playerRight:p.right,overflow:document.documentElement.scrollWidth>innerWidth,clipped,controls:a.controls,hidden:a.hidden,preload:a.preload,autoplay:a.autoplay,links:card.previousElementSibling.textContent,definition:card.nextElementSibling.textContent,columns:getComputedStyle(card).gridTemplateColumns};
  });
  assert(rect.links.includes("Read the papers") && rect.definition.includes("Project intelligence"));
  assert(rect.left>=0&&rect.right<=width+.5&&rect.playerLeft>=rect.left&&rect.playerRight<=rect.right+.5&&!rect.overflow&&!rect.clipped);
  assert(rect.hidden&&!rect.controls&&rect.preload==="none"&&!rect.autoplay);
  assert.equal(await getSpeed(page).inputValue(), "1");
  console.log(`PASS ${width}px layout (${rect.columns}), native fallback hidden only after enhancement, no clipped controls`);
}
try {
  browser = await chromium.launch({headless:true, ...(process.env.PLAYWRIGHT_EXECUTABLE ? {executablePath:process.env.PLAYWRIGHT_EXECUTABLE} : {}), args:["--mute-audio","--no-first-run","--disable-background-networking"]});
  const desktop = await open(1280), {page} = desktop;
  await layout(page, 1280);
  assert.equal(desktop.requests.length, 0, "no audio request on page load");
  assert.deepEqual(await getSpeed(page).locator("option").evaluateAll(o=>o.map(x=>x.value)), ["0.75","1","1.25","1.5","1.75","2"]);
  // The native select's platform popup handles its own keyboard navigation;
  // verify it is focusable, and exercise every native change event.
  await getSpeed(page).focus();
  assert(await getSpeed(page).evaluate(el=>document.activeElement===el));
  for(const rate of ["0.75","1","1.25","1.5","1.75","2","1.5"]){
    await getSpeed(page).selectOption(rate);
    assert.equal(await getAudio(page).evaluate(a=>a.playbackRate), Number(rate));
  }
  await getMute(page).click(); assert.equal(await getMute(page).getAttribute("aria-pressed"), "true");
  assert.equal(await getAudio(page).evaluate(a=>a.muted),true);
  await getMute(page).click(); assert.equal(await getMute(page).getAttribute("aria-pressed"), "false");
  assert.equal(desktop.requests.length, 0, "mute/rate must not load audio");
  await getPlay(page).focus(); await getPlay(page).press("Space");
  await page.waitForFunction(()=>document.querySelector(".r-podcast audio").currentTime>0.6,{},{timeout:25000});
  assert.equal(await getPlay(page).getAttribute("aria-label"),"Pause podcast");
  assert.equal(await getAudio(page).evaluate(a=>a.playbackRate),1.5);
  assert(Math.abs(await getAudio(page).evaluate(a=>a.duration)-2588.49)<.1);
  await getAudio(page).evaluate(a=>a.dispatchEvent(new Event("waiting")));
  assert.equal(await page.locator("[data-podcast-status]").textContent(),"Buffering audio…");
  await getAudio(page).evaluate(a=>a.pause());
  await page.waitForFunction(()=>document.querySelector("[data-podcast-status]").hidden&&document.querySelector("[data-podcast-play]").getAttribute("aria-label")==="Play podcast");
  await getPlay(page).press("Space");
  await page.waitForFunction(()=>!document.querySelector(".r-podcast audio").paused);
  await getPlay(page).press("Space");
  await page.waitForFunction(()=>document.querySelector(".r-podcast audio").paused);
  assert.equal(await getPlay(page).getAttribute("aria-label"),"Play podcast");
  await getSeek(page).focus();
  await page.waitForFunction(()=>{const a=document.querySelector(".r-podcast audio"),r=document.querySelector("[data-podcast-seek]");return a.paused&&!a.seeking&&Math.abs(a.currentTime-Number(r.value))<=.51});
  const before = Number(await getSeek(page).inputValue());
  // Capture the native change event target rather than assuming the range
  // hasn't received its final paused timeupdate between browser actions.
  await getSeek(page).evaluate(el=>el.addEventListener("change",()=>window.testKeyboardSeek=Number(el.value),{once:true}));
  await getSeek(page).press("ArrowRight");
  await page.waitForFunction(time=>{const a=document.querySelector(".r-podcast audio");return !a.seeking&&window.testKeyboardSeek>=time+.5&&Math.abs(a.currentTime-window.testKeyboardSeek)<.1},before,{timeout:15000});
  await getSeek(page).press("Home");
  await page.waitForFunction(()=>document.querySelector(".r-podcast audio").currentTime<.1);
  await getSeek(page).evaluate(el=>{el.value=1200;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));});
  await page.waitForFunction(()=>{const a=document.querySelector(".r-podcast audio");return !a.seeking&&Math.abs(a.currentTime-1200)<.1},{},{timeout:25000});
  assert.equal(await page.locator("[data-podcast-elapsed]").textContent(),"20:00");
  assert.equal(await page.locator("[data-podcast-duration]").textContent(),"43:08");
  assert.match(await getSeek(page).getAttribute("aria-valuetext"),/20 minutes 0 seconds of 43 minutes 8 seconds/);
  assert(desktop.responses.includes(206));
  assert.deepEqual(desktop.errors,[]);
  console.log("PASS actual playback/pause via keyboard, 1× default and speed changes, mute, time labels, keyboard seek and 20-minute byte-range seek");
  await desktop.context.close();

  const mobile=await open(390);await layout(mobile.page,390);assert.equal(mobile.requests.length,0);
  const rail=getSeek(mobile.page),box=await rail.boundingBox();await rail.tap({position:{x:box.width*.65,y:box.height/2}});
  await mobile.page.waitForFunction(()=>{const a=document.querySelector(".r-podcast audio");return !a.seeking&&a.currentTime>1300&&a.currentTime<2000&&a.paused},{},{timeout:25000});
  assert.match(await mobile.page.locator("[data-podcast-elapsed]").textContent(),/^2[0-9]:/);
  await getSpeed(mobile.page).selectOption("2");
  assert.equal(await getAudio(mobile.page).evaluate(a=>a.playbackRate),2);
  await getPlay(mobile.page).tap();
  await mobile.page.waitForFunction(()=>!document.querySelector(".r-podcast audio").paused,{},{timeout:25000});
  await getPlay(mobile.page).tap();
  assert.equal(await getAudio(mobile.page).evaluate(a=>a.paused),true);
  assert.deepEqual(mobile.errors,[]);
  console.log("PASS mobile touch-seek before play loads only on interaction, stays paused, 2× speed and play/pause");
  if(process.env.PODCAST_TEST_SCREENSHOT) await mobile.page.locator(".r-podcast").screenshot({path:process.env.PODCAST_TEST_SCREENSHOT});
  await mobile.context.close();

  const narrow=await open(320);await layout(narrow.page,320);assert.equal(narrow.requests.length,0);await narrow.context.close();
  const fallback=await open(390,{javaScriptEnabled:false});
  assert(await getAudio(fallback.page).isVisible());
  assert.equal(await getAudio(fallback.page).getAttribute("controls"),"");
  assert(await fallback.page.locator("[data-podcast-controls]").isHidden());
  assert(await fallback.page.getByRole("link",{name:"Open audio file (M4A)"}).isVisible());
  console.log("PASS native fallback with JS disabled, direct audio link");
  await fallback.context.close();

  const failure=await open(390);
  await failure.page.route("**/"+fileName, route=>route.abort());
  await getPlay(failure.page).click();
  await failure.page.locator("[data-podcast-status]").waitFor({state:"visible",timeout:20000});
  await failure.page.waitForFunction(()=>document.querySelector("[data-podcast-play]").getAttribute("aria-label")==="Play podcast");
  assert.match(await failure.page.locator("[data-podcast-status]").textContent(),/could not (load|play)/i);
  assert(await failure.page.getByRole("link",{name:"Open audio file (M4A)"}).isVisible());
  await failure.page.unroute("**/"+fileName);
  await getPlay(failure.page).click();
  await failure.page.waitForFunction(()=>document.querySelector(".r-podcast audio").currentTime>.5,{},{timeout:25000});
  assert.equal(await getPlay(failure.page).getAttribute("aria-label"),"Pause podcast");
  assert(await failure.page.locator("[data-podcast-status]").isHidden());
  console.log("PASS network failure shows recovery message and direct fallback; retry works");
  await failure.context.close();
} finally {
  if(browser) await browser.close();
  await new Promise(r=>server.close(r));
}
