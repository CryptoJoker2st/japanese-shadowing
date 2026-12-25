import {
  course,
  progress,
  fresh,
  empty,
  active,
  dayKey,
  fmt,
  parseText,
  legacy,
  check,
  cue,
} from "./model.js";
import { get, putCourse, openDB } from "./db.js";
import { dictionaries, languages } from "./i18n.js";
import { icon } from "./icons.js";
import * as player from "./player.js";
import { $, all } from "./dom.js";
const audio = $("audio"),
  panel = $("panel"),
  dialog = $("dialog");
// A user-installed local library may supply a catalogue and relative media.
// Neither JSON import nor a hosted page can enable direct filesystem paths.
const installed =
  location.protocol === "file:" && globalThis.fileDemo?.localMedia;
const publishedMedia = new Map();
const publishedId = "mensetsu-original-v1";
async function interviewCourse() {
  const [tracks, transcripts] = await Promise.all(
    ["tracks.json", "track-text.json"].map(async (name) => {
      const response = await fetch("./catalog/" + name);
      check(response.ok);
      return response.json();
    }),
  );
  const c = legacy(tracks, transcripts);
  c.id = publishedId;
  c.title = "面接練習 · 01–55";
  for (const item of c.tracks) {
    item.chapter =
      [
        "",
        "01　アルバイトの面接",
        "02　大学・専門学校入試の面接",
        "03　就職面接",
      ][Number(item.chapter)] || item.chapter;
    check(/^\d{2}\.mp3$/.test(item.audio));
    publishedMedia.set(item.audio, "./catalog/audio/" + item.audio);
    for (const page of item.refs) {
      check(/^[0-9-]+\.jpg$/.test(page));
      publishedMedia.set(page, "./catalog/pages/" + page);
    }
  }
  return c;
}
const el = (tag, txt = "", cls = "") => {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = txt;
  return node;
};
let timer,
  lang,
  stats,
  current,
  track,
  library = [],
  key = "",
  mode = "shadow",
  highlight = -1,
  lastSave = 0;
let show = { text: true, kana: true, translation: true },
  rows = [],
  pageUrl = "",
  pageToken = 0;
function read(k, backup) {
  try {
    return JSON.parse(localStorage.getItem("js1:" + k)) ?? backup;
  } catch {
    return backup;
  }
}
function store(k, data) {
  try {
    localStorage.setItem("js1:" + k, JSON.stringify(data));
  } catch {
    warn("storage");
  }
}
const t = (k) => dictionaries[languages.indexOf(lang)][k] || k;
function warn(k) {
  (dialog.open ? dialog : document.body).append($("toast"));
  $("toast").textContent = t(k);
  $("toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").hidden = true), 4500);
}
function label(id, k, image, only = false) {
  const node = typeof id === "string" ? document.getElementById(id) : id;
  node.title = t(k);
  node.setAttribute("aria-label", t(k));
  node.replaceChildren();
  if (image) node.append(icon(image));
  if (!only) node.append(t(k));
}
function button(k, action, image, only = false) {
  const b = el("button");
  b.type = "button";
  label(b, k, image, only);
  b.onclick = action;
  return b;
}
function row(...items) {
  const r = el("div", "", "row");
  r.append(...items);
  return r;
}
function pressed(id, v) {
  $(id).setAttribute("aria-pressed", String(v));
}
function translate() {
  document.documentElement.lang = lang;
  $("lang").value = lang;
  for (const n of all("[data-i]")) n.textContent = t(n.dataset.i);
  for (const n of all("[data-icon]")) {
    n.querySelector("svg")?.remove();
    n.prepend(icon(n.dataset.icon));
  }
  for (const n of all("[data-tip]")) {
    n.title = t(n.dataset.tip);
    n.setAttribute("aria-label", n.title);
  }
  $("search").placeholder = t("search");
  label(
    "theme",
    "theme",
    document.documentElement.classList.contains("dark") ? "sun" : "moon",
    true,
  );
  label(
    "play",
    audio.paused ? "play" : "pause",
    audio.paused ? "play" : "pause",
    true,
  );
}
const rec = (k = key) => (stats.records[k] ??= empty());
function save() {
  if (key) store("progress", stats);
}
function started() {
  if (!key) return;
  rec().count++;
  stats.history.unshift({ key, time: Date.now() });
  stats.history.length = Math.min(200, stats.history.length);
  save();
}
function elapsed(amount) {
  const day = dayKey();
  rec().seconds += amount;
  stats.days[day] = (stats.days[day] || 0) + amount;
}
function cursor(time, index, persist = true) {
  if (!track) return;
  if (persist) {
    rec().position = time;
    if (Date.now() - lastSave > 3000) {
      save();
      lastSave = Date.now();
    }
  }
  const i = index >= 0 ? index : active(track.lines, time);
  if (i !== highlight) {
    rows[highlight]?.classList.remove("active");
    rows[i]?.classList.add("active");
    if (i >= 0 && mode === "shadow" && !audio.paused && !dialog.open) {
      const box = rows[i]?.getBoundingClientRect();
      if (box && box.bottom > innerHeight)
        rows[i].scrollIntoView({ block: "nearest" });
    }
    highlight = i;
  }
}
function options(node, values, k) {
  const old = node.value;
  node.replaceChildren(new Option(t(k) + " · " + t("all"), ""));
  for (const v of new Set(values.filter(Boolean)))
    node.add(new Option(k === "status" ? t(v) : v, v));
  node.value = values.includes(old) ? old : "";
}
function catalogue() {
  $("course").replaceChildren(...library.map((c) => new Option(c.title, c.id)));
  $("course").value = current.id;
  for (const k of /** @type {const} */ (["chapter", "topic"]))
    options(
      $(k),
      current.tracks.map((r) => r[k]),
      k,
    );
  options($("status"), ["star", "done", "todo"], "status");
  renderList();
}
function renderList() {
  const list = $("list");
  list.replaceChildren();
  const q = $("search").value.trim().toLowerCase(),
    status = $("status").value;
  let count = 0;
  const groups = new Map();
  current.tracks.forEach((item, i) => {
    const r = stats.records[current.id + "/" + item.id] || empty();
    if (r.done) count++;
    if (
      ($("chapter").value && item.chapter !== $("chapter").value) ||
      ($("topic").value && item.topic !== $("topic").value) ||
      (status && (status === "todo" ? r.done : !r[status])) ||
      ![item.id, item.title, item.chapter, item.topic]
        .join(" ")
        .toLowerCase()
        .includes(q)
    )
      return;
    if (!groups.has(item.chapter)) {
      const group = el("div");
      group.append(el("h3", item.chapter));
      groups.set(item.chapter, group);
      list.append(group);
    }
    const b = el("button", "", "track");
    b.setAttribute("aria-current", String(track === item));
    const badge = el("span", String(i + 1).padStart(2, "0"), "num");
    if (r.done) badge.replaceChildren(icon("check"));
    else if (track === item) badge.replaceChildren(icon("wave"));
    b.append(badge, el("span", item.title));
    if (r.star) b.append(icon("star"));
    b.onclick = () => {
      if (item === track) player.toggle();
      else select(current, item, true);
      menu(false);
    };
    groups.get(item.chapter).append(b);
  });
  if (!list.children.length) list.append(el("p", t("empty")));
  $("progressLabel").textContent =
    count + " / " + current.tracks.length + " " + t("done");
  $("progress").value = count / current.tracks.length;
  $("percent").textContent = Math.round($("progress").value * 100) + "%";
  pressed("star", rec().star);
  pressed("done", rec().done);
  label("done", rec().done ? "done" : "complete", "check");
}
function transcript() {
  const base = $("lines");
  base.replaceChildren();
  rows = [];
  highlight = -1;
  for (const k in show) pressed(k, show[k] && mode !== "listen");
  if (mode === "listen") {
    base.append(
      el("p", t("silent")),
      button("reveal", () => switchMode("shadow"), "book"),
    );
    return;
  }
  track.lines.forEach((line, i) => {
    const visible = (k) => show[k] && line[k];
    if (!["text", "kana", "translation"].some(visible)) return;
    const r = el("article"),
      body = el("div", "", "copy");
    const index = el("span", String(i + 1).padStart(2, "0"), "index");
    if (line.speaker) {
      const sp = el("small", line.speaker, "speaker");
      sp.dataset.role = String(
        line.speaker.charCodeAt(line.speaker.length - 1) % 3,
      );
      body.append(sp);
    }
    for (const k of ["kana", "text", "translation"])
      if (visible(k)) {
        const p = el("div", line[k], k);
        if (k !== "translation") p.lang = "ja";
        body.append(p);
      }
    const actions = row();
    if (mode !== "read") {
      const once = button(
        "line",
        () => player.sentence(line, false, i),
        "play",
        true,
      );
      const repeat = button(
        "repeat",
        () => player.sentence(line, true, i),
        "loop",
        true,
      );
      if (line.end == null) {
        once.disabled = repeat.disabled = true;
        once.title = repeat.title = t("untimed");
      }
      actions.append(once, repeat);
    }
    actions.append(button("segment", () => editLine(i), "edit", true));
    if (line.start !== null) index.append(el("small", fmt(line.start)));
    r.append(index, body, actions);
    base.append(r);
    rows[i] = r;
  });
  if (!base.children.length) base.append(el("p", t("noText")));
  cursor(player.position(), -1, false);
}
function switchMode(m) {
  mode = m;
  for (const b of all("#modes button"))
    b.setAttribute("aria-pressed", String(b.dataset.mode === m));
  if (m === "read") audio.pause();
  document.body.dataset.mode = m;
  transcript();
}
async function media(c, name) {
  if (!name) return null;
  const local = await get("files", [c.id, name]).catch(() => null);
  if (local) return local;
  if (c.id === publishedId && publishedMedia.has(name))
    return publishedMedia.get(name);
  if (
    installed &&
    c.id === globalThis.fileDemo.course.id &&
    Object.hasOwn(installed, name)
  )
    return installed[name];
  if (c.id === "starter" && ["intro.wav", "phrases.wav"].includes(name)) {
    if (globalThis.offlineDemo) {
      const bytes = Uint8Array.from(
        atob(globalThis.offlineDemo.audio[name]),
        (s) => s.charCodeAt(0),
      );
      return new Blob([bytes], { type: "audio/wav" });
    }
    return "./example/" + name;
  }
  return null;
}
function select(c, item, autoplay = false) {
  if (key) {
    audio.pause();
    save();
  }
  current = c;
  track = item;
  key = c.id + "/" + item.id;
  store(installed ? "personal-last" : "last", key);
  $("title").textContent = item.title;
  $("trail").textContent = c.title;
  $("section").textContent = item.chapter;
  const i = c.tracks.indexOf(item);
  $("prev").disabled = i === 0;
  $("next").disabled = i === c.tracks.length - 1;
  const resume = rec().position;
  player.loadMedia(key, () => media(c, item.audio), resume, autoplay);
  catalogue();
  switchMode(mode);
  rec().position = resume;
}
function step(n) {
  const item = current.tracks[current.tracks.indexOf(track) + n];
  if (item) select(current, item, true);
}
function menu(open) {
  if (!open && !$("shell").classList.contains("open")) return;
  document.querySelector("main").inert = open;
  document.querySelector("header").inert = open;
  $("shell").classList.toggle("open", open);
  $("shade").hidden = !open;
  if (open) $("hideMenu").focus();
  else $("menu").focus();
}
function modal(k, ...items) {
  menu(false);
  $("modalTitle").textContent = t(k);
  panel.replaceChildren(...items);
  if (!dialog.open) dialog.showModal();
  panel.scrollTop = 0;
}
function close() {
  dialog.close();
}
function field(title, node) {
  const l = el("label", t(title), "field");
  l.append(node);
  return l;
}
function input(value = "", type = "text") {
  const n = el("input");
  n.type = type;
  n.value = value;
  return n;
}
function file(accept, multiple = false) {
  const f = input("", "file");
  f.accept = accept;
  f.multiple = multiple;
  return f;
}
function exportJSON(data, name) {
  const link = el("a");
  link.download = name + ".json";
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
const ext = (f) => f.name.split(".").pop().toLowerCase();
async function readFile(f) {
  check(f && f.size < 12e6);
  return f.text();
}
async function commit(c, files = [], id = c.tracks[0].id) {
  c = course(c);
  try {
    await putCourse(c, files);
  } catch {
    warn("storage");
    return;
  }
  library = library.filter((v) => v.id !== c.id);
  library.push(c);
  for (const k of /** @type {const} */ ([
    "search",
    "topic",
    "chapter",
    "status",
  ]))
    $(k).value = "";
  select(
    c,
    c.tracks.find((v) => v.id === id),
  );
  close();
  warn("saved");
}
function submit(fn, error = "badFile") {
  const b = button("save", async () => {
    b.disabled = true;
    try {
      await fn();
    } catch {
      warn(error);
    } finally {
      b.disabled = false;
    }
  });
  b.className = "primary";
  return b;
}
const uid = () => crypto.randomUUID();
function editLine(i) {
  const original = track.lines[i] ?? cue({});
  const fields = {};
  for (const k of ["text", "kana", "translation", "speaker"]) {
    const n = el("textarea");
    n.rows = k === "speaker" ? 1 : 2;
    n.value = original[k];
    fields[k] = n;
  }
  const time = (k) => {
    const n = input(original[k] ?? "", "number");
    n.min = 0;
    n.step = ".001";
    fields[k] = n;
    return field(
      k,
      row(
        n,
        button(
          "now",
          () => (n.value = player.position().toFixed(3)),
          "wave",
          true,
        ),
      ),
    );
  };
  const seek = input(String(player.position()), "range");
  seek.max = String(player.duration());
  seek.step = ".01";
  seek.setAttribute("aria-label", t("seek"));
  const mark = el("small", player.position().toFixed(2));
  seek.oninput = () => player.move(Number(seek.value));
  const sync = () => {
    seek.value = String(player.position());
    mark.textContent = player.position().toFixed(2);
  };
  audio.addEventListener("timeupdate", sync);
  dialog.addEventListener(
    "close",
    () => audio.removeEventListener("timeupdate", sync),
    { once: true },
  );
  const saveLine = submit(async () => {
    const c = structuredClone(current),
      lines = c.tracks.find((x) => x.id === track.id).lines;
    const v = Object.fromEntries(
      Object.entries(fields).map(([k, n]) => [
        k,
        ["start", "end"].includes(k)
          ? n.value === ""
            ? null
            : Number(n.value)
          : n.value,
      ]),
    );
    check(v.text || v.kana || v.translation);
    if (player.duration())
      check((v.end ?? v.start ?? 0) <= player.duration() + 0.05);
    lines[i] = cue(v);
    if (!track.lines[i] && v.start !== null) {
      const earlier = lines.findIndex(
        (l) => l.start !== null && l.start > v.start,
      );
      if (earlier >= 0) lines.splice(earlier, 0, lines.pop());
    }
    await commit(c, [], track.id);
  }, "badRange");
  const actions = row(button("cancel", close), saveLine);
  if (track.lines[i])
    actions.prepend(
      button("remove", async () => {
        if (confirm(t("deleteAsk"))) {
          const c = structuredClone(current);
          c.tracks.find((x) => x.id === track.id).lines.splice(i, 1);
          await commit(c, [], track.id);
        }
      }),
    );
  modal(
    "segment",
    el("small", t("tip")),
    row(button("ear", player.toggle, "play", true), seek, mark),
    row(time("start"), time("end")),
    ...["text", "kana", "translation", "speaker"].map((k) =>
      field(k, fields[k]),
    ),
    actions,
  );
}
const audioExt = /\.(mp3|m4a|wav|aac|ogg|opus|flac|webm|mp4)$/i;
const refExt = /\.(png|jpe?g|gif|webp|avif|pdf)$/i;
function checkFiles(files) {
  const names = new Set();
  for (const f of files) {
    check(!names.has(f.name) && (audioExt.test(f.name) || refExt.test(f.name)));
    names.add(f.name);
  }
}
function trackForm(kind) {
  const editing = kind === "edit",
    creating = kind === "newCourse",
    old = editing ? track : null;
  const title = input(old?.title),
    chapter = input(old?.chapter ?? (creating ? "" : track.chapter)),
    topic = input(old?.topic);
  const courseName = input(creating ? "" : current.title);
  const audioFile = file("audio/*"),
    sub = file(".txt,.md,.markdown,.json,.srt,.vtt,.lrc"),
    refs = file(".jpg,.jpeg,.png,.gif,.webp,.avif,.pdf", true);
  audioFile.onchange = () => {
    if (!title.value && audioFile.files[0])
      title.value = audioFile.files[0].name.replace(/\.[^.]+$/, "");
  };
  courseName.required = chapter.required = title.required = true;
  const action = submit(async () => {
    if (![courseName, chapter, title].every((node) => node.reportValidity()))
      return;
    const c = creating
      ? { id: uid(), title: courseName.value, version: 1, tracks: [] }
      : structuredClone(current);
    c.title = courseName.value;
    const af = audioFile.files[0],
      sf = sub.files[0],
      files = [...audioFile.files, ...refs.files];
    checkFiles(files);
    const existing = new Set(c.tracks.flatMap((v) => [v.audio, ...v.refs]));
    if (files.some((f) => existing.has(f.name)) && !confirm(t("replace")))
      return;
    if (sf && old?.lines.length && !confirm(t("replaceText"))) return;
    const item = {
      id: old?.id ?? uid(),
      title: title.value,
      topic: topic.value,
      chapter: chapter.value,
      audio: af?.name ?? old?.audio ?? "",
      refs: [
        ...new Set([
          ...(old?.refs || []),
          ...Array.from(refs.files, (f) => f.name),
        ]),
      ],
      lines: sf ? parseText(ext(sf), await readFile(sf)) : (old?.lines ?? []),
    };
    check(item.audio || item.lines.length || item.refs.length);
    if (editing) c.tracks[c.tracks.findIndex((v) => v.id === old.id)] = item;
    else c.tracks.push(item);
    await commit(c, files, item.id);
  });
  modal(
    kind,
    field("course", courseName),
    row(field("chapter", chapter), field("topic", topic)),
    field("title", title),
    field("media", audioFile),
    el("small", old?.audio ?? ""),
    field("subtitle", sub),
    el("small", "Markdown · TXT · JSON · LRC · SRT · VTT"),
    field("attach", refs),
    row(button("cancel", close), action),
  );
}
function importForm(old) {
  const picker = file(".json,audio/*,image/*,.pdf", true);
  if (old) picker.setAttribute("webkitdirectory", "");
  modal(
    old ? "legacy" : "config",
    el("p", t(old ? "legacyHelp" : "configHelp")),
    picker,
    submit(async () => {
      const all = Array.from(picker.files);
      const json = async (f) => JSON.parse(await readFile(f));
      let c;
      if (old)
        c = legacy(
          await json(all.find((f) => f.name === "tracks.json")),
          await json(all.find((f) => f.name === "track-text.json")),
        );
      else c = course(await json(all.find((f) => ext(f) === "json")));
      const names = new Set(c.tracks.flatMap((v) => [v.audio, ...v.refs]));
      const files = all.filter((f) => names.has(f.name));
      checkFiles(files);
      if (library.some((x) => x.id === c.id) && !confirm(t("replace"))) return;
      await commit(c, files);
    }),
  );
}
function add() {
  modal(
    "add",
    ...["newCourse", "addTrack"].map((k) =>
      button(k, () => trackForm(k), "plus"),
    ),
    button("config", () => importForm(false), "download"),
    button("legacy", () => importForm(true), "book"),
    button("exportCourse", () => exportJSON(current, current.id), "download"),
  );
}
function activity() {
  const values = Object.values(stats.records);
  const summary = row(
    ...[
      ["time", fmt(values.reduce((n, r) => n + r.seconds, 0))],
      ["count", values.reduce((n, r) => n + r.count, 0)],
      ["done", values.filter((r) => r.done).length],
    ].map(([k, v]) => {
      const e = el("div", t(k));
      e.append(el("strong", String(v)));
      return e;
    }),
  );
  summary.classList.add("summary");
  const grid = el("div", "", "heat");
  for (let i = 83; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const day = dayKey(d),
      n = stats.days[day] || 0;
    const box = el("span");
    box.title = day + " · " + fmt(n);
    box.setAttribute("aria-label", box.title);
    box.dataset.level = String(n >= 900 ? 3 : n >= 120 ? 2 : n > 0 ? 1 : 0);
    grid.append(box);
  }
  const history = el("div");
  for (const h of stats.history.slice(0, 30)) {
    const [cid, tid] = h.key.split("/"),
      c = library.find((x) => x.id === cid),
      item = c?.tracks.find((x) => x.id === tid);
    const btn = el("button", item?.title ?? h.key);
    btn.disabled = !item;
    btn.onclick = () => {
      close();
      select(c, item);
    };
    history.append(
      row(btn, el("small", new Date(h.time).toLocaleString(lang))),
    );
  }
  const restore = file(".json");
  restore.onchange = async () => {
    try {
      const data = progress(JSON.parse(await readFile(restore.files[0])));
      if (!confirm(t("confirmRestore"))) return;
      audio.pause();
      stats = data;
      save();
      select(current, track);
      close();
    } catch {
      warn("badFile");
    }
  };
  modal(
    "study",
    summary,
    el("h3", t("heat")),
    grid,
    row(
      button(
        "export",
        () => exportJSON(stats, "shadowing-progress"),
        "download",
      ),
      button("restore", () => restore.click(), "plus"),
    ),
    el("h3", t("history")),
    history.children.length ? history : el("p", t("noHistory")),
  );
}
async function reference(i = 0) {
  const token = ++pageToken;
  if (pageUrl) URL.revokeObjectURL(pageUrl);
  if (!track.refs.length)
    return modal(
      "refs",
      el("p", t("noRefs")),
      button("edit", () => trackForm("edit")),
    );
  const name = track.refs[i],
    box = el("div", "", "viewer");
  const prev = button("prev", () => reference(i - 1), "prev", true),
    next = button("next", () => reference(i + 1), "next", true);
  prev.disabled = !i;
  next.disabled = i === track.refs.length - 1;
  const controls = row(
    prev,
    el("span", i + 1 + " / " + track.refs.length),
    next,
  );
  modal("refs", controls, box);
  box.textContent = t("loading");
  const f = await media(current, name);
  if (token !== pageToken || !dialog.open) return;
  if (
    !f ||
    !refExt.test(name) ||
    (typeof f === "string" && !installed && publishedMedia.get(name) !== f)
  ) {
    box.textContent = t("badFile");
    return;
  }
  const pdf = ext({ name }) === "pdf";
  pageUrl =
    typeof f === "string"
      ? f
      : URL.createObjectURL(
          f.slice(
            0,
            f.size,
            pdf
              ? "application/pdf"
              : "image/" + ext(f).replace(/^jpg$/, "jpeg"),
          ),
        );
  const view = el(pdf ? "iframe" : "img");
  view.title = name;
  view.src = pageUrl;
  if (!pdf) {
    view.alt = name;
    const zoom = input("100", "range");
    zoom.min = "80";
    zoom.max = "350";
    zoom.setAttribute("aria-label", t("zoom"));
    zoom.oninput = () => (view.style.width = zoom.value + "%");
    controls.append(zoom);
  }
  const link = el("a", t("open"));
  link.href = pageUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  controls.append(link);
  view.onerror = () => warn("badFile");
  box.replaceChildren(view);
}
function help() {
  modal(
    "help",
    ...[
      ["Space", "play"],
      ["← / →", "forward"],
      ["Shift + ← / →", "switch"],
      ["[ / ]", "speedKeys"],
      ["A / B", "ab"],
      ["Esc", "clear"],
      ["R", "record"],
      ["F", "star"],
      ["D", "complete"],
      ["?", "help"],
    ].map(([key, k]) =>
      row(
        el("kbd", key),
        el("span", k === "forward" ? t("back") + " / " + t(k) : t(k)),
      ),
    ),
  );
}
function bind() {
  matchMedia("(max-width:920px)").addEventListener("change", () => menu(false));
  $("lang").onchange = () => {
    lang = $("lang").value;
    store("lang", lang);
    translate();
    catalogue();
    switchMode(mode);
    $("title").textContent = track.title;
    if (!audio.hasAttribute("src")) $("notice").textContent = t("missing");
    if ($("record").classList.contains("live")) label("record", "stop", "mic");
  };
  $("theme").onclick = () => {
    const dark = document.documentElement.classList.toggle("dark");
    store("dark", dark);
    label("theme", "theme", dark ? "sun" : "moon", true);
  };
  $("help").onclick = help;
  $("close").onclick = close;
  dialog.onclose = () => {
    document.body.append($("toast"));
    pageToken++;
    if (pageUrl) URL.revokeObjectURL(pageUrl);
    pageUrl = "";
  };
  $("stats").onclick = activity;
  $("home").onclick = () => {
    menu(false);
    $("title").focus();
  };
  $("menu").onclick = () => menu(true);
  $("shade").onclick = $("hideMenu").onclick = () => menu(false);
  $("course").onchange = () => {
    const c = library.find((x) => x.id === $("course").value);
    $("search").value = "";
    select(c, c.tracks[0]);
  };
  $("search").oninput = renderList;
  for (const k of /** @type {const} */ (["chapter", "topic", "status"]))
    $(k).onchange = renderList;
  $("filter").onclick = () => {
    $("filters").hidden = !$("filters").hidden;
    pressed("filter", !$("filters").hidden);
  };
  for (const k of /** @type {const} */ (["done", "star"]))
    $(k).onclick = () => {
      rec()[k] = !rec()[k];
      renderList();
      save();
    };
  for (const b of all("#modes button"))
    b.onclick = () => switchMode(b.dataset.mode);
  for (const k of /** @type {const} */ (["text", "kana", "translation"]))
    $(k).onclick = () => {
      if (mode === "listen") switchMode("shadow");
      else show[k] = !show[k];
      transcript();
    };
  $("next").onclick = () => step(1);
  $("prev").onclick = () => step(-1);
  $("add").onclick = add;
  $("edit").onclick = () => trackForm("edit");
  $("newLine").onclick = () => editLine(track.lines.length);
  $("refs").onclick = () => reference();
  $("exportCourse").onclick = () => exportJSON(current, current.id);
  document.addEventListener("keydown", (e) => {
    if (
      !(e.target instanceof Element) ||
      dialog.open ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.closest("input,select,textarea,[contenteditable]")
    )
      return;
    if (e.key === " " && e.target.closest("button")) return;
    const k = e.key.toLowerCase();
    const actions = {
      " ": "play",
      arrowleft: e.shiftKey ? "prev" : "back",
      arrowright: e.shiftKey ? "next" : "forward",
      a: "a",
      b: "b",
      r: "record",
      d: "done",
      f: "star",
      "?": "help",
    };
    if (k === "escape") {
      menu(false);
      player.resetRange();
      $("rangeBar").hidden = true;
    } else if (k === "[" || k === "]") {
      const rate = $("rate");
      rate.selectedIndex = Math.max(
        0,
        Math.min(rate.length - 1, rate.selectedIndex + (k === "]" ? 1 : -1)),
      );
      rate.dispatchEvent(new Event("change"));
    } else if (Object.hasOwn(actions, k)) {
      e.preventDefault();
      if (!e.repeat || k.startsWith("arrow")) $(actions[k]).click();
    }
  });
}
async function init() {
  lang = read(
    "lang",
    navigator.language.startsWith("ja")
      ? "ja"
      : navigator.language.startsWith("en")
        ? "en"
        : "zh-CN",
  );
  if (!languages.includes(lang)) lang = "zh-CN";
  document.documentElement.classList.toggle(
    "dark",
    read("dark", matchMedia("(prefers-color-scheme: dark)").matches),
  );
  translate();
  try {
    stats = progress(read("progress", fresh()));
  } catch {
    stats = fresh();
    warn("storage");
  }
  try {
    await openDB();
    library = (await get("courses")).map(course);
  } catch {
    warn("storage");
  }
  const online =
    location.protocol !== "file:" &&
    !new URLSearchParams(location.search).has("demo");
  if (installed || online) {
    const original = installed
      ? course(globalThis.fileDemo.course)
      : await interviewCourse();
    const saved = library.find((c) => c.id === original.id);
    library = library.filter((c) => c.id !== original.id && c.id !== "starter");
    library.unshift(saved ?? original);
  } else if (!library.some((c) => c.id === "starter"))
    library.unshift(
      course(
        globalThis.offlineDemo?.course ??
          globalThis.fileDemo?.course ??
          (await (await fetch("./example/course.json")).json()),
      ),
    );
  player.setup({
    t,
    warn,
    label,
    elapsed,
    started,
    save,
    cursor,
    next: () => step(1),
  });
  bind();
  const [cid, tid] = String(
    read(installed ? "personal-last" : "last", ""),
  ).split("/");
  const c = library.find((x) => x.id === cid) ?? library[0];
  select(c, c.tracks.find((x) => x.id === tid) ?? c.tracks[0]);
}
init().catch(() => {
  $("title").textContent = t("badFile");
  warn("badFile");
});
