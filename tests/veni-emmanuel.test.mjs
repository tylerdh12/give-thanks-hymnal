import assert from "node:assert/strict";
import test from "node:test";
import { HYMN, NOTES, REFRAIN_TEXT, VERSE_TEXT, abcPitch, measuresOf, midi, toAbc } from "../hymns/veni-emmanuel.mjs";

test("hymn 715 is the E-minor Veni Emmanuel setting", () => {
  assert.equal(HYMN.number, "715");
  assert.equal(HYMN.title, "O Come, O Come, Emmanuel");
  assert.equal(HYMN.category, "Advent");
  assert.equal(HYMN.tune, "VENI EMMANUEL");
  assert.equal(HYMN.meter, "L.M. with refrain");
  assert.equal(HYMN.key, "E minor");
  assert.equal(HYMN.time, "4/4");
  assert.match(HYMN.credit, /Neale, 1851/);
  assert.match(HYMN.credit, /Baker, 1861/);
  assert.match(HYMN.credit, /Hymns of the Kingdom of God, 1910, alt/);
});

test("the pickup is a quarter note and every later measure fills 4/4", () => {
  const measures = measuresOf();
  assert.equal(measures[0].reduce((sum, note) => sum + note.dur, 0), 1);
  for (const measure of measures.slice(1)) {
    assert.equal(measure.reduce((sum, note) => sum + note.dur, 0), 4);
  }
});

test("all four verses and the refrain use the printed words", () => {
  assert.deepEqual(VERSE_TEXT.map((verse) => verse.replaceAll("\n", " ")), [
    "O come, O come, Emmanuel, and ransom captive Israel, that mourns in lowly exile here, until the Son of God appear.",
    "O come, thou Rod of Jesse, free thine own from Satan's tyranny; from depths of hell thy people save, and give them vict'ry o'er the grave.",
    "O come, thou Dayspring, come and cheer our spirits by thine advent here; disperse the gloomy clouds of night, and death's dark shadows put to flight.",
    "O come, thou Key of David, come, and open wide our heav'nly home; make safe the way that leads on high, and close the path to misery.",
  ]);
  assert.equal(REFRAIN_TEXT, "Rejoice! Rejoice! Emmanuel shall come to thee, O Israel.");
});

// Independent of abcPitch: uppercase C is C4, each comma drops an octave, lowercase c is C5.
function abcTokenToMidi(token) {
  let body = token.replace(/[()]/g, "").replace(/\d+$/, "");
  let accidental = 0;
  let natural = false;
  if (body.startsWith("^")) {
    accidental = 1;
    body = body.slice(1);
  } else if (body.startsWith("_")) {
    accidental = -1;
    body = body.slice(1);
  } else if (body.startsWith("=")) {
    natural = true;
    body = body.slice(1);
  }
  const letter = body[0];
  const marks = body.slice(1);
  const commas = [...marks].filter((mark) => mark === ",").length;
  const apostrophes = [...marks].filter((mark) => mark === "'").length;
  const octave = letter === letter.toUpperCase() ? 4 - commas : 5 + apostrophes;
  const pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter.toUpperCase()];
  let pitch = (octave + 1) * 12 + pc + accidental;
  // E minor's one sharp: a written F with no accidental sounds F#.
  if (!natural && accidental === 0 && letter.toUpperCase() === "F") pitch += 1;
  return pitch;
}

function voiceTokens(abc, voice) {
  const label = `[V:${voice}]`;
  return abc
    .split("\n")
    .filter((line) => line.startsWith(label))
    .map((line) => line.slice(label.length))
    .join(" ")
    .split(/\s+/)
    .filter((token) => token && token !== "|");
}

test("printed ABC octaves match the MIDI pitches, including bass A2 and G2", () => {
  assert.equal(abcPitch("G2"), "G,,");
  assert.equal(abcPitch("A2"), "A,,");
  assert.equal(abcPitch("B2"), "B,,");
  assert.equal(abcPitch("C3"), "C,");
  assert.equal(abcPitch("G3"), "G,");
  assert.equal(abcPitch("A3"), "A,");
  assert.equal(abcPitch("B3"), "B,");
  assert.equal(abcPitch("C4"), "C");
  assert.equal(abcPitch("B4"), "B");
  assert.equal(abcPitch("C5"), "c");
  assert.equal(abcPitch("F#2"), "F,,");
  assert.equal(abcPitch("F#3"), "F,");
  assert.equal(abcPitch("F#4"), "F");
  assert.equal(abcPitch("F#5"), "f");
  for (const name of ["G2", "A2", "B2", "C3", "G3", "A3", "C4", "E4", "B4", "C5", "E5", "F#2", "F#3", "F#4"]) {
    assert.equal(abcTokenToMidi(abcPitch(name)), midi(name), name);
  }
  const abc = toAbc();
  for (const [voice, id] of [["s", "S"], ["a", "A"], ["t", "T"], ["b", "B"]]) {
    const tokens = voiceTokens(abc, id);
    assert.equal(tokens.length, NOTES.length, voice);
    tokens.forEach((token, index) => {
      const name = NOTES[index][voice];
      assert.equal(abcTokenToMidi(token), midi(name), `${voice} ${name} printed ${token}`);
    });
  }
  const bass = voiceTokens(abc, "B").join(" ");
  assert.match(bass, /A,,/);
  assert.match(bass, /G,,/);
  assert.doesNotMatch(bass, /[^,]A,(?!,)/);
  assert.doesNotMatch(bass, /[^,]G,(?!,)/);
});

test("every chord stays in a congregational SATB range", () => {
  const range = { s: [64, 76], a: [57, 72], t: [48, 67], b: [40, 60] };
  for (const note of NOTES) {
    for (const voice of ["s", "a", "t", "b"]) {
      const pitch = midi(note[voice]);
      assert.ok(pitch >= range[voice][0] && pitch <= range[voice][1], `${voice} ${note[voice]}`);
    }
  }
});
