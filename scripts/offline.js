import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import "./build.js";

const read = (name) => readFile("dist/" + name, "utf8");
const assets = {
  course: JSON.parse(await read("example/course.json")),
  audio: {},
};
for (const file of ["intro.wav", "phrases.wav"])
  assets.audio[file] = (await readFile("dist/example/" + file)).toString(
    "base64",
  );
const js = (
  await build({
    entryPoints: ["dist/studio.js"],
    bundle: true,
    write: false,
    minify: true,
    target: "es2022",
    define: { "globalThis.offlineDemo": JSON.stringify(assets) },
  })
).outputFiles[0].text.trim();
if (/<\/script/i.test(js)) throw Error("Unexpected script boundary");
const hash = createHash("sha256").update(js).digest("base64");
const css = await read("studio.css");
const html = (await read("index.html"))
  .replace(
    "default-src 'self';",
    "default-src 'none'; script-src 'sha256-" + hash + "';",
  )
  .replace("connect-src 'self'", "connect-src 'none'")
  .replace("img-src 'self' blob:", "img-src data: blob:")
  .replace(
    '<link rel="stylesheet" href="./studio.css">',
    () => "<style>" + css + "</style>",
  )
  .replaceAll(
    "./mark.svg",
    "data:image/svg+xml," + encodeURIComponent(await read("mark.svg")),
  )
  .replace('<script defer src="./start.js"></script>', "")
  .replace("</body>", () => "<script>" + js + "</script></body>");
await mkdir(".local", { recursive: true });
const target = existsSync("site/local-library.svg")
  ? ".local/demo.html"
  : ".local/Japanese-Shadowing.html";
await writeFile(target, html);
console.log("Offline app ready in .local/");
