import { mkdir, copyFile, readdir, readFile } from "node:fs/promises";
import { course, legacy } from "../site/model.js";
import { join, relative } from "node:path";
export const files = [
  "index.html",
  "start.js",
  "file-app.js",
  "mark.svg",
  "studio.css",
  "db.js",
  "dom.js",
  "icons.js",
  "i18n.js",
  "model.js",
  "player.js",
  "studio.js",
  "example/course.json",
  "example/intro.wav",
  "example/phrases.wav",
];
const demo = course(
  JSON.parse(await readFile("site/example/course.json", "utf8")),
);
for (const track of demo.tracks)
  if (!files.includes("example/" + track.audio)) throw Error("missing example");
const catalog = async (name) =>
  JSON.parse(await readFile("site/catalog/" + name, "utf8"));
const interview = legacy(
  await catalog("tracks.json"),
  await catalog("track-text.json"),
);
const pages = new Set(interview.tracks.flatMap((track) => track.refs));
if (interview.tracks.length !== 55 || pages.size !== 66)
  throw Error("Incomplete interview course");
files.push("catalog/tracks.json", "catalog/track-text.json");
for (const track of interview.tracks) {
  if (!/^\d\d$/.test(track.id) || track.audio !== track.id + ".mp3")
    throw Error("Unexpected track");
  files.push("catalog/audio/" + track.audio);
}
for (const page of pages) {
  if (!/^[0-9-]+\.jpg$/.test(page)) throw Error("Unexpected scan");
  files.push("catalog/pages/" + page);
}
const dirs = ["example", "catalog", "catalog/audio", "catalog/pages"];
for (const directory of dirs)
  await mkdir("dist/" + directory, { recursive: true });
for (const entry of await readdir("dist", {
  recursive: true,
  withFileTypes: true,
})) {
  const path = relative("dist", join(entry.parentPath, entry.name)).replaceAll(
    "\\",
    "/",
  );
  if (
    entry.isSymbolicLink() ||
    !(entry.isDirectory() ? dirs.includes(path) : files.includes(path))
  )
    throw Error("Unexpected build file: " + path);
}
for (const name of files) await copyFile("site/" + name, "dist/" + name);
console.log("Static release:", files.length, "files");
