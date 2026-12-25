import { fmt } from "./model.js";
import { $ } from "./dom.js";
const audio = $("audio"),
  take = $("take");
let region = null,
  compareAt = null,
  peaks = [],
  request = 0,
  recorder,
  stream,
  waiting = false;
let segmentFinished = false;
let current = "",
  url = "",
  tick = 0,
  frame,
  ready = false,
  boundaryLocked = false;
const takes = new Map();
let hooks;
export function position() {
  return audio.currentTime;
}
export function duration() {
  return Number.isFinite(audio.duration) ? audio.duration : 0;
}
export function move(value, reset = true) {
  if (!ready) return;
  if (reset && !(region?.end === null)) resetRange();
  audio.currentTime = Math.max(0, Math.min(value, duration()));
  update();
}
export function resetRange() {
  region = null;
  compareAt = null;
  boundaryLocked = false;
  $("a").textContent = "A";
  $("b").textContent = "B";
  $("ab").setAttribute("aria-pressed", "false");
  draw();
}
function setRange(start, end, repeat, index = -1) {
  region = { start, end, repeat, index };
  $("a").textContent = "A · " + start.toFixed(2);
  $("b").textContent = end == null ? "B" : "B · " + end.toFixed(2);
  $("ab").setAttribute("aria-pressed", String(end != null && repeat));
  draw();
}
export function sentence(line, repeat, index) {
  if (line.start === null || line.end === null) return hooks.warn("untimed");
  if (!ready || line.end > duration() + 0.05 || line.end - line.start < 0.08)
    return hooks.warn("badRange");
  if (region?.index === index && region.repeat === repeat && !audio.paused) {
    audio.pause();
    resetRange();
    return;
  }
  resetRange();
  setRange(line.start, Math.min(line.end, duration()), repeat, index);
  move(line.start, false);
  play();
}
function draw() {
  const c = $("wave"),
    ctx = c.getContext("2d");
  const w = c.clientWidth * 2,
    h = c.clientHeight * 2;
  if (!w || !h) return;
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  ctx.clearRect(0, 0, w, h);
  const scale = w / (duration() || 1),
    pos = position() * scale;
  if (region) {
    ctx.fillStyle = "#96f7bd33";
    ctx.fillRect(
      region.start * scale,
      0,
      ((region.end ?? duration()) - region.start) * scale,
      h,
    );
  }
  for (let x = 0; x < w; x += 9) {
    const size = Math.max(
      6,
      (peaks[Math.floor((x / w) * peaks.length)] || 0) * h * 0.9,
    );
    ctx.fillStyle = x < pos ? "#8df1bd" : "#87b6aa";
    ctx.beginPath();
    ctx.roundRect(x, (h - size) / 2, 5, size, 3);
    ctx.fill();
  }
  ctx.fillStyle = "#b4ffcd";
  ctx.fillRect(pos, 0, 3, h);
}
async function waveform(blob, token) {
  if (
    !blob ||
    blob.size > 8e6 ||
    !duration() ||
    duration() > 240 ||
    !window.OfflineAudioContext
  )
    return;
  try {
    const ctx = new OfflineAudioContext(1, 1, 16000);
    const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
    if (token !== request) return;
    const data = decoded.getChannelData(0);
    const n = 400,
      bins = [];
    for (let i = 0; i < n; i++) {
      let amp = 0;
      for (
        let j = Math.floor((i * data.length) / n);
        j < ((i + 1) * data.length) / n;
        j += 3
      )
        amp = Math.max(amp, Math.abs(data[j] || 0));
      bins.push(amp);
    }
    const max = Math.max(...bins, 0.001);
    peaks = bins.map((v) => Math.sqrt(v / max));
    draw();
  } catch {
    /* Unsupported decoder. Native playback and seek still work. */
  }
}
function account() {
  if (!tick) return;
  const now = performance.now();
  hooks.elapsed((now - tick) / 1000);
  tick = now;
}
function update() {
  if (!ready) return;
  const t = position(),
    d = duration();
  $("seek").value = String(d ? t / d : 0);
  $("elapsed").textContent = fmt(t);
  hooks.cursor(t, region?.index ?? -1);
  draw();
  if (!ready || boundaryLocked || audio.seeking) return;
  const end = compareAt?.end ?? region?.end;
  if (end != null && t >= end - 0.009 && (!audio.paused || audio.ended)) {
    boundaryLocked = true;
    segmentFinished = true;
    if (compareAt) {
      audio.pause();
      compareAt = null;
      resetRange();
      playTake();
    } else if (region.repeat) {
      move(region.start, false);
      if (audio.paused) play();
    } else {
      audio.pause();
      resetRange();
    }
  }
}
function animate() {
  update();
  if (!audio.paused) frame = requestAnimationFrame(animate);
}
function showTake() {
  take.pause();
  take.removeAttribute("src");
  const saved = takes.get(current);
  if (saved) take.src = saved.url;
  $("review").hidden = !saved;
}
export function stopRecording() {
  if (recorder?.state === "recording") recorder.stop();
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  hooks.label("record", "record", "mic");
  $("record").classList.remove("live");
}
async function record() {
  if (waiting) return;
  if (recorder?.state === "recording") {
    stopRecording();
    return;
  }
  const token = request,
    key = current;
  waiting = true;
  try {
    if (!window.MediaRecorder) throw Error();
    const input = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (token !== request) {
      input.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = input;
    const rec = new MediaRecorder(stream),
      chunks = [];
    const start = position() >= duration() ? 0 : position(),
      begin = performance.now(),
      speed = audio.playbackRate;
    const end = region?.end;
    recorder = rec;
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    rec.onstop = () => {
      if (!chunks.length) return;
      const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
      if (takes.has(key)) URL.revokeObjectURL(takes.get(key).url);
      takes.set(key, {
        url,
        start,
        end: end ?? start + ((performance.now() - begin) * speed) / 1000,
      });
      if (key === current) showTake();
    };
    rec.onerror = () => {
      stopRecording();
      hooks.warn("badMic");
    };
    rec.start();
    hooks.label("record", "stop", "mic");
    $("record").classList.add("live");
  } catch {
    stopRecording();
    hooks.warn("badMic");
  } finally {
    waiting = false;
  }
}
function playTake() {
  take.currentTime = 0;
  take.play().catch(() => hooks.warn("badAudio"));
}
export function play() {
  if (!ready)
    return hooks.warn(
      audio.error
        ? "badAudio"
        : audio.hasAttribute("src")
          ? "loading"
          : "missing",
    );
  if (region?.end != null && position() >= region.end)
    move(region.start, false);
  take.pause();
  audio.play().catch((e) => {
    if (e.name !== "AbortError") hooks.warn("badAudio");
  });
}
export function toggle() {
  if (audio.paused) play();
  else audio.pause();
}
export async function loadMedia(key, loader, resume, autoplay) {
  segmentFinished = false;
  const token = ++request;
  stopRecording();
  audio.pause();
  tick = 0;
  current = key;
  ready = false;
  audio.onloadedmetadata = null;
  audio.onerror = null;
  audio.removeAttribute("src");
  audio.load();
  if (url.startsWith("blob:")) URL.revokeObjectURL(url);
  url = "";
  peaks = [];
  resetRange();
  showTake();
  $("rangeBar").hidden = true;
  $("duration").textContent = "–:––";
  $("elapsed").textContent = "0:00";
  $("seek").value = "0";
  $("notice").textContent = hooks.t("loading");
  try {
    const source = await loader();
    const blob = typeof source === "string" ? null : source;
    if (token !== request) return;
    if (!source) throw Error();
    url = blob ? URL.createObjectURL(blob) : source;
    audio.onerror = () => {
      $("notice").textContent = hooks.t("badAudio");
      ready = false;
    };
    audio.onloadedmetadata = () => {
      if (token !== request) return;
      ready = true;
      $("notice").textContent = "";
      $("duration").textContent = fmt(duration());
      audio.playbackRate = Number($("rate").value);
      move(resume < duration() - 0.05 ? resume : 0, false);
      if (blob) waveform(blob, token);
      else if (globalThis.fileDemo) {
        peaks = globalThis.fileDemo.peaks[source] ?? [];
        draw();
      } else if (window.OfflineAudioContext)
        fetch(source)
          .then((r) => r.blob())
          .then((data) => {
            if (token === request) waveform(data, token);
          })
          .catch(() => {});
      if (autoplay) play();
    };
    audio.src = url;
  } catch {
    if (token === request) $("notice").textContent = hooks.t("missing");
  }
}
export function setup(api) {
  hooks = api;
  for (let n = 5; n <= 20; n++)
    $("rate").add(new Option((n / 10).toFixed(1) + "×", String(n / 10)));
  $("rate").value = "1";
  $("rate").onchange = () => (audio.playbackRate = Number($("rate").value));
  $("policy").onchange = resetRange;
  $("play").onclick = toggle;
  $("seek").oninput = () => move(Number($("seek").value) * duration());
  $("back").onclick = () => move(position() - 5);
  $("forward").onclick = () => move(position() + 5);
  $("ab").onclick = () => {
    $("rangeBar").hidden = !$("rangeBar").hidden;
    if ($("rangeBar").hidden) resetRange();
  };
  $("a").onclick = () => {
    resetRange();
    $("rangeBar").hidden = false;
    setRange(position(), null, false);
  };
  $("b").onclick = () => {
    if (!region || position() - region.start < 0.1)
      return hooks.warn("interval");
    setRange(region.start, position(), true);
    move(region.start, false);
    play();
  };
  $("clear").onclick = resetRange;
  $("mine").onclick = () => {
    audio.pause();
    compareAt = null;
    if (take.paused) playTake();
    else take.pause();
  };
  $("compare").onclick = () => {
    if (!ready) return hooks.warn("missing");
    resetRange();
    compareAt = takes.get(current);
    compareAt = { ...compareAt, end: Math.min(duration(), compareAt.end) };
    move(compareAt.start, false);
    play();
  };
  $("record").onclick = record;
  take.onerror = () => {
    if (take.hasAttribute("src")) hooks.warn("badAudio");
  };
  audio.onplaying = () => {
    tick = performance.now();
    cancelAnimationFrame(frame);
    animate();
  };
  audio.onwaiting = () => {
    account();
    tick = 0;
  };
  audio.onplay = () => {
    segmentFinished = false;
    hooks.label("play", "pause", "pause", true);
    hooks.started();
  };
  audio.onpause = () => {
    account();
    tick = 0;
    cancelAnimationFrame(frame);
    hooks.label("play", "play", "play", true);
    hooks.save();
  };
  audio.onseeked = () => {
    segmentFinished = false;
    boundaryLocked = false;
    update();
    // A paused seek can be the last event before a reload.
    if (ready && audio.paused) hooks.save();
  };
  audio.ontimeupdate = () => {
    account();
    update();
  };
  audio.onended = () => {
    if (!audio.ended || !ready || segmentFinished) return;
    if (region?.end != null || compareAt) {
      update();
      return;
    }
    if ($("policy").value === "loop") {
      move(0);
      play();
    } else if ($("policy").value === "auto") hooks.next();
  };
  new ResizeObserver(draw).observe($("wave"));
  window.addEventListener("pagehide", () => {
    account();
    audio.pause();
    stopRecording();
    hooks.save();
  });
}
