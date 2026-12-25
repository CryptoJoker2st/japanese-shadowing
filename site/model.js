export function check(ok) {
  if (!ok) throw Error("invalid");
}
const seconds = (n) => Number.isFinite(n) && n >= 0 && n <= 864000;
const id = (s) =>
  typeof s === "string" &&
  /^[a-z0-9_-]{1,96}$/i.test(s) &&
  !(s in Object.prototype);
function str(s, max = 20000) {
  check(typeof s === "string" && s.length <= max);
  return s;
}
function name(s) {
  check(str(s, 200).trim().length);
  return s.trim();
}
export function filename(s) {
  check(!/[/\\:?#]/.test(name(s)) && s !== "." && s !== "..");
  return s;
}
export function cue(row) {
  const {
    start = null,
    end = null,
    text = "",
    kana = "",
    translation = "",
    speaker = "",
  } = row;
  check(start === null || seconds(start));
  check(end === null || (seconds(end) && start !== null && end > start));
  return {
    start,
    end,
    text: str(text),
    kana: str(kana),
    translation: str(translation),
    speaker: str(speaker, 120),
  };
}
export function cues(rows) {
  check(Array.isArray(rows) && rows.length <= 5000);
  let last = -1;
  return rows.map((item) => {
    const c = cue(typeof item === "string" ? { text: item } : item);
    if (c.start !== null) {
      check(c.start >= last);
      last = c.end ?? c.start;
    }
    return c;
  });
}
export function course(data) {
  check(
    data.version === 1 &&
      id(data.id) &&
      Array.isArray(data.tracks) &&
      data.tracks.length > 0 &&
      data.tracks.length <= 1000,
  );
  const seen = new Set();
  const tracks = data.tracks.map((t) => {
    check(id(t.id) && !seen.has(t.id));
    seen.add(t.id);
    check(Array.isArray(t.refs ?? []) && (t.refs ?? []).length <= 500);
    return {
      id: t.id,
      title: name(t.title),
      chapter: name(t.chapter),
      topic: str(t.topic ?? "", 200),
      audio: t.audio ? filename(t.audio) : "",
      refs: (t.refs ?? []).map(filename),
      lines: cues(t.lines ?? []),
    };
  });
  return { version: 1, id: data.id, title: name(data.title), tracks };
}
function stamp(s) {
  const parts = s.replace(",", ".").split(":").map(Number);
  check(
    parts.length >= 2 &&
      parts.length <= 3 &&
      parts.every((n) => Number.isFinite(n) && n >= 0) &&
      parts.at(-1) < 60 &&
      (parts.length === 2 || parts[1] < 60),
  );
  return parts.reduce((n, v) => n * 60 + v, 0);
}
export function parseText(ext, raw) {
  const text = raw
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim();
  check(text);
  if (ext === "json") {
    const d = JSON.parse(text);
    return cues(Array.isArray(d) ? d : d.lines);
  }
  if (ext === "srt" || ext === "vtt") {
    const out = [];
    for (const block of text.split(/\n[ \t]*\n+/)) {
      if (/^(WEBVTT|NOTE|STYLE|REGION)\b/.test(block) && !block.includes("-->"))
        continue;
      const rows = block.split("\n"),
        i = rows.findIndex((s) => s.includes("-->"));
      check(i === 0 || i === 1);
      const match = rows[i].match(/^([\d:.,]+)\s*-->\s*([\d:.,]+)(?:\s+.*)?$/);
      check(match);
      out.push({
        start: stamp(match[1]),
        end: stamp(match[2]),
        text: rows
          .slice(i + 1)
          .join("\n")
          .replace(/<[^>]*>/g, ""),
      });
    }
    check(out.length);
    return cues(out);
  }
  if (ext === "lrc") {
    const out = [];
    const offset =
      Number(text.match(/^\[offset:([+-]?\d+)\]/im)?.[1] ?? 0) / 1000;
    for (const row of text.split("\n")) {
      const re = /\[(\d+:\d\d(?:\.\d+)?)\]/g;
      for (const m of row.matchAll(re))
        out.push({
          start: Math.max(0, stamp(m[1]) + offset),
          text: row.replace(re, "").trim(),
          end: null,
        });
    }
    check(out.length);
    out.sort((a, b) => a.start - b.start);
    return cues(
      out.map((row, i) => ({ ...row, end: out[i + 1]?.start ?? null })),
    );
  }
  return cues(
    text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        const [text, kana, translation, speaker] = s
          .replace(/^#{1,6}\s+|^[-*]\s+/g, "")
          .split("\t");
        return { text, kana, translation, speaker };
      }),
  );
}
// The old sections are not parallel corpora. Never guess a line-to-line alignment.
export function legacy(tracks, transcripts) {
  return course({
    version: 1,
    id: "offline-v1",
    title: "面接 · 01–55",
    tracks: tracks.map((t) => {
      let translated = false;
      const lines = transcripts[t.id].text
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          if (/^【.+译文】$/.test(s)) translated = true;
          if (s === "【日语原文】") translated = false;
          const m = s.match(
            /^((?:\d+\s*)?[A-CＡ-Ｃ①②③]|面接官|応募者|面试官|あなた)\s*[:：]\s*(.*)$/,
          );
          return {
            [translated ? "translation" : "text"]: m ? m[2] : s,
            speaker: m ? m[1] : "",
          };
        });
      return {
        id: t.id,
        title: t.trackTitle,
        chapter: String(t.unit),
        topic: t.sectionJa,
        audio: t.audio.split("/").pop(),
        refs: t.pages.map((p) => p.src.split("/").pop()),
        lines,
      };
    }),
  });
}
export const fresh = () => ({ version: 1, records: {}, days: {}, history: [] });
export const empty = () => ({
  position: 0,
  seconds: 0,
  count: 0,
  done: false,
  star: false,
});
export function progress(data) {
  check(
    data.version === 1 &&
      Array.isArray(data.history) &&
      data.history.length <= 200,
  );
  const out = fresh();
  const key = (k) => k.split("/").length === 2 && k.split("/").every(id);
  for (const [k, v] of Object.entries(data.records)) {
    check(
      key(k) &&
        seconds(v.position) &&
        Number.isFinite(v.seconds) &&
        v.seconds >= 0 &&
        Number.isSafeInteger(v.count) &&
        v.count >= 0 &&
        typeof v.done === "boolean" &&
        typeof v.star === "boolean",
    );
    out.records[k] = {
      position: v.position,
      seconds: v.seconds,
      count: v.count,
      done: v.done,
      star: v.star,
    };
  }
  for (const [day, n] of Object.entries(data.days)) {
    check(/^\d{4}-\d\d-\d\d$/.test(day) && Number.isFinite(n) && n >= 0);
    out.days[day] = n;
  }
  out.history = data.history.map(({ key: k, time }) => {
    check(
      key(k) &&
        Number.isSafeInteger(time) &&
        time > 0 &&
        time < 8640000000000000,
    );
    return { key: k, time };
  });
  return out;
}
export function dayKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function active(lines, time) {
  return lines.findIndex(
    (l) =>
      l.start !== null &&
      time >= l.start &&
      (l.end === null ? time === l.start : time < l.end),
  );
}
export function fmt(n) {
  return Number.isFinite(n)
    ? Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0")
    : "–:––";
}
