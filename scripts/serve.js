import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { files } from "./build.js";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};
export function server() {
  return createServer(async (req, res) => {
    const route =
      req.url
        .split("?")[0]
        .replace(/^\/japanese-shadowing\//, "/")
        .slice(1) || "index.html";
    if (!files.includes(route)) {
      res.writeHead(404);
      res.end();
      return;
    }
    try {
      const data = await readFile("dist/" + route);
      const headers = {
        "Content-Type": types[extname(route)],
        "X-Content-Type-Options": "nosniff",
        "Accept-Ranges": "bytes",
      };
      const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      if (range) {
        const start = Number(range[1]),
          end = Math.min(data.length - 1, Number(range[2] || data.length - 1));
        if (start > end) {
          res.writeHead(416, { "Content-Range": "bytes */" + data.length });
          res.end();
          return;
        }
        res.writeHead(206, {
          ...headers,
          "Content-Range": "bytes " + start + "-" + end + "/" + data.length,
          "Content-Length": end - start + 1,
        });
        res.end(data.subarray(start, end + 1));
        return;
      }
      res.writeHead(200, { ...headers, "Content-Length": data.length });
      res.end(data);
    } catch {
      res.writeHead(500);
      res.end();
    }
  });
}
if (import.meta.main)
  server().listen(4173, "127.0.0.1", () =>
    console.log("http://127.0.0.1:4173/"),
  );
