// Render the hymn 715 score and the Salamander-piano accompaniment
// from hymns/veni-emmanuel.mjs. Run from the repo root:
//   node scripts/build-veni-emmanuel.mjs
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HYMN, NOTES, measuresOf, toAbc, midi } from "../hymns/veni-emmanuel.mjs";

function loadPackage(name) {
  const candidates = [
    resolve(dirname(fileURLToPath(import.meta.url)), "../node_modules", name, "package.json"),
    `/tmp/hymn-tools/node_modules/${name}/package.json`,
  ];
  for (const pkgJson of candidates) {
    if (existsSync(pkgJson)) return createRequire(pkgJson)(name);
  }
  throw new Error(`Install ${name} (npm install ${name}) before building the hymn.`);
}
const { JSDOM } = loadPackage("jsdom");
const abcjs = loadPackage("abcjs");

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assets = resolve(root, "assets");
mkdirSync(assets, { recursive: true });

const abc = toAbc();
writeFileSync(resolve(root, "hymns/veni-emmanuel.abc"), abc);

const dom = new JSDOM("<!doctype html><html><body><div id='paper'></div></body></html>");
globalThis.document = dom.window.document;
globalThis.window = dom.window;
globalThis.DOMParser = dom.window.DOMParser;
globalThis.XMLSerializer = dom.window.XMLSerializer;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.SVGElement = dom.window.SVGElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;

const rendered = abcjs.renderAbc("paper", abc, {
  add_classes: true,
  staffwidth: 980,
  paddingleft: 8,
  paddingright: 8,
});
if (rendered[0].warnings?.length) {
  console.log("abcjs warnings:");
  for (const warning of rendered[0].warnings) console.log(" -", warning);
}
// Four lyric lines sit too close to the bass staff. Lift them into the gap under the tune.
for (const lyric of dom.window.document.querySelectorAll(".abcjs-lyric")) {
  const y = Number(lyric.getAttribute("y"));
  if (Number.isFinite(y)) lyric.setAttribute("y", String(y - 62));
}
const inner = dom.window.document.querySelector("svg");
if (!inner) throw new Error("abcjs did not draw a score");
const box = inner.getAttribute("viewBox");
const innerW = Number(box ? box.split(" ")[2] : inner.getAttribute("width"));
const innerH = Number(box ? box.split(" ")[3] : inner.getAttribute("height"));
if (!innerW || !innerH) throw new Error("Score SVG has no size");

const header = 78;
const footer = 78;
const width = Math.max(1040, innerW + 48);
const height = header + innerH + footer;
const musicX = Math.round((width - innerW) / 2);

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
<title>${HYMN.title} ${HYMN.number}</title>
<rect width="100%" height="100%" fill="#fffdf8"/>
<text x="${width - 36}" y="28" text-anchor="end" font-family="Times New Roman, Times, serif" font-size="13" letter-spacing="2.4" fill="#3a3428">ADVENT</text>
<text x="${width / 2 - 18}" y="58" text-anchor="middle" font-family="Times New Roman, Times, serif" font-size="28" fill="#1c1914">${HYMN.title}</text>
<text x="${width / 2 + innerW / 2 - 36}" y="58" font-family="Times New Roman, Times, serif" font-size="22" fill="#1c1914">${HYMN.number}</text>
<g transform="translate(${musicX} ${header})">
${inner.innerHTML}
</g>
<text x="36" y="${height - 36}" font-family="Times New Roman, Times, serif" font-size="11" fill="#3a3428">${escapeXml(HYMN.credit)}</text>
<text x="${width - 36}" y="${height - 46}" text-anchor="end" font-family="Times New Roman, Times, serif" font-size="13" letter-spacing="1.4" fill="#1c1914">${HYMN.tune}</text>
<text x="${width - 36}" y="${height - 28}" text-anchor="end" font-family="Times New Roman, Times, serif" font-size="12" font-style="italic" fill="#3a3428">${HYMN.meter}</text>
</svg>
`;
const scorePath = resolve(assets, "veni-emmanuel.svg");
writeFileSync(scorePath, svg.replaceAll("&nbsp;", "&#160;").replaceAll("&ensp;", "&#8194;").replaceAll("&emsp;", "&#8195;"));
console.log("score", scorePath, `${width}x${height}`);

const beat = 60 / HYMN.tempo;
const measures = measuresOf();
const introMeasures = measures.slice(-2);
const breathBeats = 2;
const stanzaBeats = NOTES.reduce((sum, note) => sum + note.dur, 0);
const introBeats = introMeasures.reduce((sum, measure) => sum + measure.reduce((s, note) => s + note.dur, 0), 0);

function schedule(measuresToPlay, startBeat) {
  const events = [];
  let beatAt = startBeat;
  // The first measure of the full piece is the pickup, whose notes were stored
  // with the piece starting on the anacrusis. Intro measures are full bars.
  for (const measure of measuresToPlay) {
    let cursor = beatAt;
    for (const note of measure) {
      for (const voice of ["s", "a", "t", "b"]) {
        events.push({
          midi: midi(note[voice]),
          voice,
          start: cursor * beat,
          dur: note.dur * beat,
          slur: note.slur,
        });
      }
      cursor += note.dur;
    }
    beatAt += measure.reduce((sum, note) => sum + note.dur, 0);
  }
  return { events, endBeat: beatAt };
}

const gain = { s: 0.92, a: 0.7, t: 0.68, b: 0.86 };
const intro = schedule(introMeasures, 0);
let cursor = intro.endBeat + breathBeats;
const cues = [];
const all = [...intro.events];
for (let stanza = 0; stanza < 4; stanza++) {
  cues.push(Number((cursor * beat).toFixed(3)));
  const played = schedule(measures, cursor);
  all.push(...played.events);
  cursor = played.endBeat + (stanza < 3 ? breathBeats : 0);
}
const duration = cursor * beat + 1.4;

const noteList = {
  sampleRate: 44100,
  duration,
  cues,
  tempo: HYMN.tempo,
  events: all.map((event) => ({
    ...event,
    gain: gain[event.voice],
  })),
};
const notePath = "/tmp/veni-notes.json";
writeFileSync(notePath, JSON.stringify(noteList));
console.log("cues", cues, "duration", duration.toFixed(2));

const audio = spawnSync("python3", [resolve(root, "scripts/mix-veni-emmanuel.py"), notePath, resolve(assets, "veni-emmanuel.m4a")], {
  stdio: "inherit",
});
if (audio.status !== 0) process.exit(audio.status ?? 1);

function escapeXml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}

// Keep the cue list next to the other build products for the page wiring.
writeFileSync(resolve(root, "hymns/veni-emmanuel.cues.json"), JSON.stringify({ cues, duration: Number(duration.toFixed(3)), tempo: HYMN.tempo }, null, 2));
console.log("built");
