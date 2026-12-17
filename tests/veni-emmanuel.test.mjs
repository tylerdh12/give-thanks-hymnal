import assert from "node:assert/strict";
import test from "node:test";
import { HYMN, NOTES, REFRAIN_TEXT, VERSE_TEXT, measuresOf, midi } from "../hymns/veni-emmanuel.mjs";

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

test("every chord stays in a congregational SATB range", () => {
  const range = { s: [64, 76], a: [57, 72], t: [48, 67], b: [40, 60] };
  for (const note of NOTES) {
    for (const voice of ["s", "a", "t", "b"]) {
      const pitch = midi(note[voice]);
      assert.ok(pitch >= range[voice][0] && pitch <= range[voice][1], `${voice} ${note[voice]}`);
    }
  }
});
