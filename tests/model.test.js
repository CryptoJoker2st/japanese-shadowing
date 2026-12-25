import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  course,
  cues,
  active,
  fresh,
  empty,
  legacy,
  progress,
  parseText,
  dayKey,
} from "../site/model.js";
import { dictionaries } from "../site/i18n.js";
const sample = () =>
  JSON.parse(readFileSync("site/example/course.json", "utf8"));
test("sample boundaries fit measured PCM", () => {
  for (const t of course(sample()).tracks) {
    const wav = readFileSync("site/example/" + t.audio);
    assert.equal(t.lines.at(-1).end, (wav.length - 44) / wav.readUInt32LE(28));
    assert.equal(active(t.lines, t.lines[1].start), 1);
  }
});
test("timeless text remains timeless", () => {
  for (const ext of ["txt", "md"])
    assert.equal(parseText(ext, "# 先生\tせんせい\t老师")[0].start, null);
  assert.equal(parseText("json", '[{"text":"朝"}]')[0].end, null);
});
test("SRT VTT and LRC", () => {
  assert.equal(
    parseText("vtt", "WEBVTT\n\n00:01.200 --> 00:03.000 align:start\n私")[0]
      .start,
    1.2,
  );
  assert.equal(
    parseText("srt", "1\r\n00:01:03,500 --> 00:01:04,700\r\nA\r\nB")[0].end,
    64.7,
  );
  const lines = parseText("lrc", "[00:01.00][00:02.10]朝\n[00:04.20]夜");
  assert.deepEqual(
    lines.map((v) => v.end),
    [2.1, 4.2, null],
  );
});
test("reject overlap, invalid times, prototype names and remote paths", () => {
  assert.throws(() =>
    cues([
      { start: 1, end: 3 },
      { start: 2, end: 4 },
    ]),
  );
  assert.throws(() => cues([{ start: 0, end: -2 }]));
  for (const id of ["__proto__", "x/y", "constructor"])
    assert.throws(() => course({ ...sample(), id }));
  for (const audio of ["https://example.com/a.mp3", "../secret", "C:\\file"]) {
    const c = sample();
    c.tracks[0].audio = audio;
    assert.throws(() => course(c));
  }
});
test("legacy preserves independent sections", () => {
  const c = legacy(
    [
      {
        id: "01",
        trackTitle: "A",
        unit: 1,
        sectionJa: "a",
        pages: [],
        audio: "audio/a.mp3",
      },
    ],
    { "01": { text: "A：私\n【中文译文】\n我" } },
  );
  assert.equal(c.tracks[0].lines[2].translation, "我");
  assert.equal(c.tracks[0].lines[0].speaker, "A");
});
test("progress round-trip and validation", () => {
  const p = fresh();
  p.records["starter/intro"] = empty();
  p.days[dayKey()] = 1;
  assert.deepEqual(progress(JSON.parse(JSON.stringify(p))), p);
  p.records["starter/intro"].seconds = -10;
  assert.throws(() => progress(p));
});
test("all language strings and static labels exist", () => {
  const page = readFileSync("site/index.html", "utf8");
  for (const d of dictionaries) {
    assert.ok(Object.values(d).every(Boolean));
    for (const m of page.matchAll(/data-(?:tip|i)="(\w+)"/g))
      assert.ok(d[m[1]]);
  }
});
