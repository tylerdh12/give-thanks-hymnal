// O Come, O Come, Emmanuel — hymn 715.
// Public-domain tune (French processional, 15th c.) and text
// (Latin, tr. J. M. Neale, 1851; rev. Henry W. Baker, 1861),
// harmonized in the Hymns of the Kingdom of God, 1910, tradition.
//
// One pass is the verse plus the refrain. Four verses share these notes.
// Durations are in quarter-lengths. A note may not cross a barline.
// The first note is the quarter-note pickup (it ends on beat 0).

export const HYMN = {
  id: "veni-emmanuel",
  title: "O Come, O Come, Emmanuel",
  number: "715",
  category: "Advent",
  tune: "VENI EMMANUEL",
  meter: "L.M. with refrain",
  key: "E minor",
  keySignature: "Emin",
  time: "4/4",
  tempo: 92,
  credit:
    "Words: Latin, 9th c.; tr. J. M. Neale, 1851; rev. Henry W. Baker, 1861. Music: French processional melody, 15th c.; harm. Hymns of the Kingdom of God, 1910, alt.",
};

// Syllables, in order, for each verse. A null keeps the previous syllable (melisma).
const V1 = split(`
O come, O come, Em-man-u-el, and ran-som cap-tive
Is-ra-el, that mourns in low-ly ex-ile here,
un-til the Son of God ap-pear.
`);
const V2 = split(`
O come, thou Rod of Jes-se, free thine own from Sa-tan's
tyr-an-ny; from depths of hell thy peo-ple save,
and give them vic-t'ry o'er the grave.
`);
const V3 = split(`
O come, thou Day-spring, come and cheer our spir-its by thine
ad-vent here; dis-perse the gloom-y clouds of night,
and death's dark shad-ows put to flight.
`);
const V4 = split(`
O come, thou Key of Da-vid, come, and o-pen wide our
heav'n-ly home; make safe the way that leads on high,
and close the path to mis-er-y.
`);
const REF = split(`
Re-joice! Re-joice! Em-man-u-el
shall come to thee, O Is-ra-el.
`);

function split(text) {
  const out = [];
  for (const word of text.replace(/\n/g, " ").trim().split(/\s+/).filter(Boolean)) {
    const parts = word.split("-");
    if (parts.length === 1) {
      out.push(word);
      continue;
    }
    parts.forEach((part, i) => {
      out.push(i < parts.length - 1 ? part + "-" : part);
    });
  }
  return out;
}

// Chord: duration, soprano, alto, tenor, bass, lyric index kind.
// kind "v" consumes the next verse syllable from all four verses.
// kind "r" consumes the next refrain syllable.
// kind "m" is a melisma (no new syllable).
// slur joins this note to the next in every voice.
const raw = [
  // —— System 1. "O come, O come, Emmanuel, and ransom captive" ——
  row(1, "B4", "G4", "B3", "E3", "v"),
  row(2, "B4", "E4", "G3", "E3", "v", { slur: true }),
  row(1, "A4", "D4", "F#3", "D3", "v"),
  row(1, "G4", "E4", "B3", "E3", "v"),
  row(2, "A4", "C4", "E3", "A2", "v", { slur: true }),
  row(2, "B4", "D4", "G3", "G2", "v"),
  row(1, "B4", "G4", "D4", "G2", "v"),
  row(1, "A4", "E4", "C4", "A2", "v"),
  row(1, "G4", "E4", "B3", "E3", "v"),
  row(0.5, "G4", "E4", "B3", "E3", "v", { slur: true }),
  row(0.5, "A4", "F#4", "C4", "A2", "v"),
  row(1, "B4", "G4", "D4", "G2", "v"),
  row(3, "A4", "E4", "C4", "A2", "v", { system: true }),

  // —— System 2. "Israel, that mourns in lowly exile here," ——
  row(1, "G4", "E4", "B3", "E3", "v"),
  row(0.5, "E4", "B3", "G3", "E3", "v", { slur: true }),
  row(0.5, "E4", "B3", "G3", "E3", "v"),
  row(1, "G4", "D4", "B3", "G2", "v"),
  row(1, "A4", "E4", "C4", "A2", "v"),
  row(1, "G4", "E4", "B3", "E3", "v"),
  row(1, "A4", "F#4", "D4", "D3", "v"),
  row(1, "B4", "G4", "D4", "G2", "v"),
  row(1, "C5", "G4", "E4", "C3", "v"),
  row(1, "B4", "G4", "D4", "G2", "v"),
  row(3, "E4", "B3", "G3", "E3", "v", { system: true }),

  // —— System 3. "until the Son of God appear. Rejoice! Rejoice!" ——
  row(1, "B4", "G4", "B3", "E3", "v"),
  row(2, "B4", "E4", "G3", "E3", "v", { slur: true }),
  row(1, "A4", "D4", "F#3", "D3", "v"),
  row(1, "G4", "E4", "B3", "E3", "v"),
  row(1, "A4", "C4", "E3", "A2", "v"),
  row(1, "B4", "D4", "G3", "G2", "v"),
  row(1, "G4", "E4", "B3", "E3", "v"),
  row(3, "E4", "B3", "G3", "E3", "v"),
  row(1, "B4", "G4", "B3", "E3", "r"),
  row(2, "B4", "E4", "G3", "E3", "r", { slur: true }),
  row(1, "A4", "D4", "F#3", "D3", "r"),
  row(1, "G4", "E4", "B3", "E3", "r", { system: true }),

  // —— System 4. "Emmanuel shall come to thee, O Israel." ——
  row(2, "A4", "C4", "E3", "A2", "r", { slur: true }),
  row(2, "B4", "D4", "G3", "G2", "r"),
  row(1, "B4", "G4", "D4", "G2", "r"),
  row(1, "A4", "E4", "C4", "A2", "r"),
  row(0.5, "E4", "C4", "A3", "A2", "r", { slur: true }),
  row(0.5, "F#4", "D4", "A3", "D3", "m"),
  row(1, "G4", "E4", "B3", "E3", "r"),
  row(1, "A4", "E4", "C4", "A2", "r"),
  row(1, "B4", "D4", "G3", "G2", "r"),
  row(1, "B4", "G4", "D4", "G2", "r"),
  row(1, "A4", "F#4", "D4", "D3", "r"),
  row(0.5, "G4", "E4", "B3", "E3", "r", { slur: true }),
  row(0.5, "E4", "B3", "G3", "E3", "r"),
  row(1, "F#4", "D4", "A3", "D3", "m"),
  row(1, "G4", "E4", "B3", "E3", "m"),
  row(1, "F#4", "D4", "A3", "D3", "m"),
  row(4, "E4", "B3", "G3", "E3", "m"),
];

function row(dur, s, a, t, b, kind, extra = {}) {
  return { dur, s, a, t, b, kind, ...extra };
}

function buildLyrics() {
  const v = [V1, V2, V3, V4].map((list) => list.slice());
  const r = REF.slice();
  return raw.map((note) => {
    if (note.kind === "m") return [null, null, null, null];
    if (note.kind === "r") {
      const word = r.shift();
      if (!word) throw new Error("Ran out of refrain syllables");
      return [word, null, null, null];
    }
    const words = v.map((list) => list.shift());
    if (words.some((w) => !w)) throw new Error("Ran out of verse syllables at " + note.s);
    return words;
  });
}

const lyricRows = buildLyrics();
if (V1.length || V2.length || V3.length || V4.length) {
  // buildLyrics shifted copies; the originals must be fully consumed.
}
// Re-check by counting kinds.
const vCount = raw.filter((n) => n.kind === "v").length;
const rCount = raw.filter((n) => n.kind === "r").length;
if (vCount !== V1.length || vCount !== V2.length || vCount !== V3.length || vCount !== V4.length) {
  throw new Error(`Verse syllable mismatch: notes ${vCount}, verses ${[V1, V2, V3, V4].map((v) => v.length).join("/")}`);
}
if (rCount !== REF.length) throw new Error(`Refrain syllable mismatch: notes ${rCount}, words ${REF.length}`);

export const NOTES = raw.map((note, i) => ({
  dur: note.dur,
  s: note.s,
  a: note.a,
  t: note.t,
  b: note.b,
  slur: Boolean(note.slur),
  system: Boolean(note.system),
  lyric: lyricRows[i],
  refrain: note.kind === "r" || (note.kind === "m" && i > 0 && raw.slice(0, i).some((n) => n.kind === "r") && !raw.slice(0, i + 1).some(() => false)),
}));

// A melisma after a refrain syllable belongs to the refrain.
let seenRefrain = false;
for (let i = 0; i < NOTES.length; i++) {
  if (raw[i].kind === "r") seenRefrain = true;
  NOTES[i].refrain = seenRefrain;
}

export const VERSE_TEXT = [
  "O come, O come, Emmanuel, and ransom captive Israel,\nthat mourns in lowly exile here,\nuntil the Son of God appear.",
  "O come, thou Rod of Jesse, free thine own from Satan's tyranny;\nfrom depths of hell thy people save,\nand give them vict'ry o'er the grave.",
  "O come, thou Dayspring, come and cheer our spirits by thine advent here;\ndisperse the gloomy clouds of night,\nand death's dark shadows put to flight.",
  "O come, thou Key of David, come, and open wide our heav'nly home;\nmake safe the way that leads on high,\nand close the path to misery.",
];

export const REFRAIN_TEXT = "Rejoice! Rejoice! Emmanuel shall come to thee, O Israel.";

export function measuresOf(notes = NOTES) {
  let pos = -notes[0].dur;
  const measures = [];
  let current = [];
  for (const note of notes) {
    const start = pos;
    const end = pos + note.dur;
    const crossed = Math.floor(end - 1e-9) > Math.floor(start + 1e-9) && Math.abs(end % 4) > 1e-6 && end % 4 !== 0;
    if (start >= 0) {
      const barAt = Math.ceil((start + 1e-9) / 4) * 4;
      if (end > barAt + 1e-6 && Math.abs(end - barAt) > 1e-6 && start < barAt - 1e-6) {
        const word = note.lyric?.[0] || "(melisma)";
        throw new Error(`Note ${note.s} “${word}” crosses a barline (${start} → ${end})`);
      }
    }
    current.push(note);
    pos = end;
    if (pos >= 0 && Math.abs(pos % 4) < 1e-6) {
      measures.push(current);
      current = [];
    }
  }
  if (current.length) throw new Error("Music does not finish on a barline");
  if (Math.abs(pos % 4) > 1e-6) throw new Error("Trailing partial measure");
  return measures;
}

export function midi(name) {
  const match = /^([A-G])(#|b)?(-?\d+)$/.exec(name);
  if (!match) throw new Error("Bad pitch " + name);
  const pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[match[1]];
  const acc = match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0;
  return (Number(match[3]) + 1) * 12 + pc + acc;
}

export function abcPitch(name, clef) {
  const match = /^([A-G])(#)?(-?\d+)$/.exec(name);
  if (!match) throw new Error("Bad pitch " + name);
  const letter = match[1];
  const sharp = match[2] === "#";
  const oct = Number(match[3]);
  // ABC middle C is C4, written C. Uppercase A–B are A4–B4, so A3 is A, and A2 is A,,.
  // Lowercase is the next octave (c = C5); each apostrophe goes up one more.
  // The clef does not change the written octave: ABC pitches are sounding pitches.
  void clef;
  let token;
  if (oct >= 5) token = letter.toLowerCase() + "'".repeat(oct - 5);
  else token = letter + ",".repeat(4 - oct);
  // F# is in the E minor key signature, so it is not marked with ^.
  if (sharp && letter !== "F") token = "^" + token;
  return token;
}

export function durationToAbc(dur) {
  // L:1/8, so a quarter is 2, an eighth is 1, a half is 4, a dotted half is 6, a whole is 8.
  const eighths = Math.round(dur * 2);
  const map = { 1: "E", 2: "Q", 3: "Q.", 4: "H", 6: "H.", 8: "W" };
  if (!map[eighths]) throw new Error("Unsupported duration " + dur);
  return map[eighths];
}

function abcLen(eighths) {
  if (eighths === 1) return "";
  if (eighths === 2) return "2";
  if (eighths === 3) return "3";
  if (eighths === 4) return "4";
  if (eighths === 6) return "6";
  if (eighths === 8) return "8";
  throw new Error("Bad eighth count " + eighths);
}

export function systemsOf(notes = NOTES) {
  const systems = [];
  let current = [];
  for (const note of notes) {
    current.push(note);
    if (note.system) {
      systems.push(current);
      current = [];
    }
  }
  if (current.length) systems.push(current);
  return systems;
}

function voiceTokens(notes, voice, startPos) {
  const clef = voice === "s" || voice === "a" ? "treble" : "bass";
  const out = [];
  let pos = startPos;
  let open = false;
  for (const note of notes) {
    pos += note.dur;
    const eighths = Math.round(note.dur * 2);
    let token = abcPitch(note[voice], clef) + abcLen(eighths);
    if (note.slur && !open) {
      token = "(" + token;
      open = true;
    } else if (open) {
      open = false;
      token = token + ")";
      if (note.slur) {
        token = "(" + token;
        open = true;
      }
    }
    out.push(token);
    if (Math.abs(pos % 4) < 1e-6) out.push("|");
  }
  if (open) throw new Error("Unclosed slur in " + voice);
  return out.join(" ");
}

function lyricLine(notes, verse) {
  return notes
    .map((note) => (note.lyric[verse] == null ? "*" : note.lyric[verse]))
    .join(" ");
}

export function toAbc(notes = NOTES) {
  let pos = -notes[0].dur;
  const blocks = systemsOf(notes).map((system) => {
    const start = pos;
    pos += system.reduce((sum, note) => sum + note.dur, 0);
    const soprano = `[V:S] ${voiceTokens(system, "s", start)}`;
    const words = [0, 1, 2, 3].map((verse) => `w: ${lyricLine(system, verse)}`).join("\n");
    const others = ["a", "t", "b"]
      .map((voice) => `[V:${voice.toUpperCase()}] ${voiceTokens(system, voice, start)}`)
      .join("\n");
    return `${soprano}\n${words}\n${others}`;
  });
  return `X:1
T: 
M: 4/4
L: 1/8
K: Emin
%%score (S A) | (T B)
%%stretchlast 1
%%staffwidth 980
%%scale 1
%%partsbox 0
%%vocalspace 92
%%sysstaffsep 36
%%staffsep 24
V:S clef=treble
V:A clef=treble
V:T clef=bass
V:B clef=bass
${blocks.join("\n")}
`;
}

export function plainVerse(syllables) {
  return syllables
    .join(" ")
    .replace(/-/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Fail fast on an impossible bar layout so the score and the audio cannot drift.
measuresOf(NOTES);
