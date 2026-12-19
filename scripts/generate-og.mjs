// Generates the six static OG cards (1200x630) in /public/og by rendering an
// HTML version of the result card in headless Chromium and screenshotting it.
// Fonts are reused from the Next build output (.next/static) so the cards
// match the on-site typography. Run `npm run build` first, then `npm run og`.

import { chromium } from "playwright-core";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CSS_DIR = path.join(ROOT, ".next", "static", "css");
const MEDIA_DIR = path.join(ROOT, ".next", "static", "media");
const OUT_DIR = path.join(ROOT, "public", "og");
const CHROME =
  process.env.OG_CHROME_PATH ??
  "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";

const ARCHETYPES = [
  { slug: "builder", name: "The Builder", accent: "#f2a93b", identity: "You have more ideas than time. AI is how you finally turn them into real things." },
  { slug: "juggler", name: "The Juggler", accent: "#a78bfa", identity: "A lot on your plate, all at once. AI is the extra pair of hands that stops things slipping." },
  { slug: "operator", name: "The Operator", accent: "#6ba7cf", identity: "You keep things running. AI earns its place by making the day smoother, not by adding to it." },
  { slug: "rationaliser", name: "The Rationaliser", accent: "#35c98d", identity: "You are the one who brings order to the mess. AI is your shortcut from a tangle to something clear." },
  { slug: "auditor", name: "The Auditor", accent: "#ec5f82", identity: "You trust nothing until you have checked it yourself. AI is useful, and it is on probation." },
  { slug: "explorer", name: "The Explorer", accent: "#34c9c0", identity: "You are still figuring out where AI fits. Curious, no pressure, happy to poke around." },
];

// Emblem SVGs, verbatim from components/emblems (colour via currentColor).
const EMBLEMS = {
  builder: `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"><rect x="18" y="64" width="50" height="18" rx="3"/><rect x="26" y="45" width="46" height="18" rx="3"/><rect x="38" y="26" width="42" height="18" rx="3" fill="currentColor"/><path d="M60 20 l3 -8 M73 22 l7 -5 M79 33 l9 -1" stroke-width="3.4"/></svg>`,
  juggler: `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3.2"><ellipse cx="50" cy="50" rx="40" ry="20"/><ellipse cx="50" cy="50" rx="20" ry="40"/><circle cx="50" cy="50" r="7" fill="currentColor" stroke="none"/><circle cx="10" cy="50" r="4.6" fill="currentColor" stroke="none"/><circle cx="90" cy="50" r="4.6" fill="currentColor" stroke="none"/><circle cx="50" cy="10" r="4.6" fill="currentColor" stroke="none"/><circle cx="71" cy="83" r="4.6" fill="currentColor" stroke="none"/><circle cx="79" cy="21" r="4.6" fill="currentColor" stroke="none"/></svg>`,
  operator: `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M24 76 A34 34 0 1 1 76 76"/><line x1="50" y1="52" x2="72" y2="34"/><circle cx="50" cy="52" r="5.5" fill="currentColor" stroke="none"/><line x1="50" y1="11" x2="50" y2="18" stroke-width="3"/><line x1="21" y1="24" x2="26" y2="29" stroke-width="3"/><line x1="79" y1="24" x2="74" y2="29" stroke-width="3"/><line x1="13" y1="52" x2="20" y2="52" stroke-width="3"/><line x1="80" y1="52" x2="87" y2="52" stroke-width="3"/></svg>`,
  rationaliser: `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 26 C26 14 12 42 30 38 C14 50 30 58 20 66 C34 64 24 80 42 74"/><path d="M46 50 h13 m-5 -5 l5 5 -5 5"/><g fill="currentColor" stroke="none"><circle cx="70" cy="34" r="4"/><circle cx="82" cy="34" r="4"/><circle cx="94" cy="34" r="4"/><circle cx="70" cy="50" r="4"/><circle cx="82" cy="50" r="4"/><circle cx="94" cy="50" r="4"/><circle cx="70" cy="66" r="4"/><circle cx="82" cy="66" r="4"/><circle cx="94" cy="66" r="4"/></g></svg>`,
  auditor: `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="4"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="23"/><path d="M39 51 l8 9 16 -20" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  explorer: `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M50 6 L57 43 L94 50 L57 57 L50 84 L43 57 L6 50 L43 43 Z" fill="currentColor" stroke="none"/><line x1="50" y1="50" x2="73" y2="27"/><line x1="50" y1="50" x2="73" y2="73"/><line x1="50" y1="50" x2="27" y2="73"/><line x1="50" y1="50" x2="27" y2="27"/></svg>`,
};

async function buildFontCss() {
  let css = "";
  for (const file of await readdir(CSS_DIR)) {
    if (file.endsWith(".css")) css += await readFile(path.join(CSS_DIR, file), "utf8");
  }
  const faces = css.match(/@font-face\{[^}]*\}/g) ?? [];
  const out = [];
  for (let face of faces) {
    if (face.includes("Fallback")) continue;
    const family = face.includes("Bricolage")
      ? "Bricolage Grotesque"
      : face.includes("Inter")
        ? "Inter"
        : null;
    if (!family) continue;
    const urlMatch = face.match(/url\((\/_next\/static\/media\/[^)]+\.woff2)\)/);
    if (!urlMatch) continue;
    const fileName = path.basename(urlMatch[1]);
    const data = await readFile(path.join(MEDIA_DIR, fileName));
    face = face
      .replace(/font-family:[^;]+;/, `font-family:'${family}';`)
      .replace(urlMatch[1], `data:font/woff2;base64,${data.toString("base64")}`);
    out.push(face);
  }
  if (!out.length) throw new Error("No font faces found — run `npm run build` first");
  return out.join("\n");
}

function cardHtml(a, fontCss) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${fontCss}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;--ac:${a.accent};
  background:radial-gradient(120% 80% at 50% -10%, #1b1d2e 0%, #131421 55%, #101019 100%);
  font-family:'Inter',sans-serif;color:#e9e9ed;display:flex;align-items:center;justify-content:center}
.card{position:relative;width:1120px;height:550px;border-radius:34px;overflow:hidden;
  background:linear-gradient(180deg, color-mix(in oklab, var(--ac) 15%, #14151f) 0%, #14151f 62%);
  border:2px solid color-mix(in oklab, var(--ac) 34%, #2a2c3e);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding:48px 80px}
.glow{position:absolute;top:-160px;left:50%;transform:translateX(-50%);width:560px;height:460px;
  background:radial-gradient(circle, color-mix(in oklab, var(--ac) 40%, transparent), transparent 68%);filter:blur(10px)}
.head{position:absolute;top:34px;left:52px;right:52px;display:flex;justify-content:space-between;align-items:center}
.kicker{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:20px;letter-spacing:.2em;
  text-transform:uppercase;color:color-mix(in oklab, var(--ac) 60%, #c4c5cf)}
.mark{font-family:'Bricolage Grotesque',sans-serif;font-weight:500;font-size:20px;letter-spacing:.12em;color:#9a9ba6}
.emblem{position:relative;width:190px;height:190px;color:var(--ac)}
.halo{position:absolute;inset:-34px;border-radius:999px;
  background:radial-gradient(circle, color-mix(in oklab, var(--ac) 46%, transparent), transparent 70%);filter:blur(14px)}
h1{position:relative;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:88px;
  line-height:1;letter-spacing:-.02em;color:var(--ac)}
p{position:relative;font-size:28px;line-height:1.5;color:#d6d7de;max-width:34ch;text-align:center}
</style></head><body>
<div class="card">
  <div class="glow"></div>
  <div class="head"><span class="kicker">Your AI archetype</span><span class="mark">quiz.example.com</span></div>
  <div class="emblem"><div class="halo"></div><div style="position:relative;width:100%;height:100%">${EMBLEMS[a.slug]}</div></div>
  <h1>${a.name}</h1>
  <p>${a.identity}</p>
</div>
</body></html>`;
}

const fontCss = await buildFontCss();
await mkdir(OUT_DIR, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const a of ARCHETYPES) {
  await page.setContent(cardHtml(a, fontCss), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const file = path.join(OUT_DIR, `${a.slug}.png`);
  await writeFile(file, await page.screenshot({ type: "png" }));
  console.log("wrote", file);
}
await browser.close();
