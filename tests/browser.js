import { chromium, firefox, webkit } from "playwright";
import { strict as assert } from "node:assert";
import { mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { server } from "../scripts/serve.js";
const srv = server().listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r));
const url = "http://127.0.0.1:" + srv.address().port + "/japanese-shadowing/";
let failed = false;
for (const name of (process.env.ENGINES || "chromium,firefox,webkit").split(
  ",",
)) {
  const engine = { chromium, firefox, webkit, msedge: chromium }[name];
  let browser, page;
  try {
    browser = await engine.launch({
      channel: name === "msedge" ? "msedge" : undefined,
      timeout: 16000,
    });
    page = await browser.newPage({
      viewport: { width: 1440, height: 970 },
      locale: "zh-CN",
      colorScheme: "light",
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    page.on("request", (r) => {
      if (!r.url().startsWith(url) && !r.url().startsWith("blob:"))
        errors.push(r.url());
    });
    const click = (s) => page.locator(s).first().click();
    const ready = () =>
      page.waitForFunction(() => document.querySelector("audio").duration > 0);
    await page.goto(url);
    await ready();
    assert.equal(await page.locator(".track").count(), 55);
    await click("#play");
    await page.waitForFunction(
      () => document.querySelector("#audio").currentTime > 0.1,
    );
    await click("#play");
    await click("#refs");
    await page.waitForFunction(
      () => document.querySelector(".viewer img")?.naturalWidth > 0,
    );
    await click("#close");
    await page.goto(url + "?demo");
    await ready();
    assert.equal(await page.locator("article").count(), 3);
    await page.waitForTimeout(300);
    if (process.env.SCREENS && name === "chromium") {
      await mkdir("docs/screens", { recursive: true });
      await page.screenshot({
        path: "docs/screens/desktop.png",
        fullPage: true,
      });
    }
    await click("#play");
    await page.waitForFunction(
      () => document.querySelector("audio").currentTime > 0.15,
    );
    await click("#play");
    await click("#star");
    await click("#done");
    await page.locator("#forward").press("Enter");
    await page.waitForFunction(() => {
      const audio = document.querySelector("#audio");
      return !audio.seeking && audio.currentTime > 4;
    });
    await page.reload();
    await ready();
    await page.waitForFunction(
      () => document.querySelector("audio").currentTime > 4,
    );
    assert.equal(await page.getAttribute("#star", "aria-pressed"), "true");
    await page.selectOption("#rate", "2");
    assert.equal(
      await page.locator("#audio").evaluate((a) => a.playbackRate),
      2,
    );
    await page.selectOption("#rate", "1");
    await click("[data-mode=listen]");
    assert.equal(await page.locator("article").count(), 0);
    await click("[data-mode=read]");
    await click("[data-mode=shadow]");
    await click("#kana");
    assert.equal(await page.locator(".kana").count(), 0);
    await click("#kana");
    await click("#lines article button");
    await page.waitForFunction(
      () =>
        document.querySelector("audio").paused &&
        document.querySelector("audio").currentTime > 1.4 &&
        document.querySelector("audio").currentTime < 2,
    );
    await click("#ab");
    await click("#a");
    await click("#play");
    await page.waitForTimeout(400);
    await click("#b");
    await page.waitForTimeout(800);
    assert.equal(await page.getAttribute("#ab", "aria-pressed"), "true");
    assert.ok(
      await page.evaluate(
        () => document.querySelector("audio").currentTime < 2.5,
      ),
    );
    await click("#clear");
    await click("#play");
    await click("#ab");
    await page.selectOption("#lang", "ja");
    await click("#theme");
    await page.setViewportSize({ width: 390, height: 844 });
    if (process.env.SCREENS && name === "chromium")
      await page.screenshot({
        path: "docs/screens/mobile.png",
        fullPage: true,
      });
    for (const width of [320, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 840 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        engine.name() + " overflow " + width,
      );
    }
    await page.selectOption("#lang", "en");
    await page.selectOption("#policy", "loop");
    await page.evaluate(() => {
      document.querySelector("audio").currentTime = 10.1;
    });
    await click("#play");
    await page.waitForFunction(
      () =>
        document.querySelector("audio").currentTime < 1 &&
        !document.querySelector("audio").paused,
    );
    await page.waitForFunction(() => {
      const media = document.querySelector("audio");
      return !media.seeking && media.currentTime > 0.15 && !media.paused;
    });
    await page.selectOption("#policy", "auto");
    await page.evaluate(() => {
      document.querySelector("audio").currentTime = 10.1;
    });
    await page.waitForFunction(
      () =>
        document.querySelector("audio").duration < 4 &&
        !document.querySelector("audio").paused,
    );
    await click("#play");
    await click("#stats");
    const progressDownload = page.waitForEvent("download");
    await click(".summary ~ .row button");
    const backup = await (await progressDownload).path();
    await click("#close");
    await click("#star");
    await click("#stats");
    const picker = page.waitForEvent("filechooser");
    await page.locator(".summary ~ .row button").nth(1).click();
    page.once("dialog", (d) => d.accept());
    await (await picker).setFiles(backup);
    await page.waitForSelector("#dialog:not([open])", { state: "attached" });
    assert.equal(await page.getAttribute("#star", "aria-pressed"), "false");
    if (name === "chromium") {
      // Reuse a local sample stream, never touch a physical microphone.
      await page.evaluate(() => {
        navigator.mediaDevices.getUserMedia = async () => {
          const sample = new Audio("./example/intro.wav");
          sample.muted = true;
          await sample.play();
          return sample.captureStream();
        };
      });
      await click("#record");
      await page.waitForSelector("#record.live");
      await page.waitForTimeout(500);
      await click("#record");
      await page.waitForSelector("#review:not([hidden])");
      await click("#compare");
      await page.waitForFunction(() => !document.querySelector("#take").paused);
    }

    await click("#add");
    await click("#panel>button");
    const fields = page.locator("#panel input");
    await fields.nth(0).fill("My class");
    await fields.nth(1).fill("Lesson");
    await fields.nth(3).fill("<b>Test</b>");
    await fields.nth(4).setInputFiles({
      name: "intro.wav",
      mimeType: "audio/wav",
      buffer: await readFile("site/example/intro.wav"),
    });
    await fields.nth(5).setInputFiles({
      name: "a.srt",
      mimeType: "text/plain",
      buffer: Buffer.from(
        "1\\n00:00:00,000 --> 00:00:01,500\\nこんにちは".replaceAll(
          "\\n",
          "\n",
        ),
      ),
    });
    await page.locator("#panel .primary").press("Enter");
    await page.waitForFunction(() => {
      const dialog = document.querySelector("#dialog");
      const toast = dialog.querySelector("#toast:not([hidden])");
      if (dialog.open && toast) throw Error(toast.textContent);
      return !dialog.open;
    });
    const limited =
      name === "webkit" &&
      process.platform === "win32" &&
      (await page.evaluate(() => !window.AudioContext));
    if (limited) {
      await page.waitForFunction(
        () =>
          document.querySelector("audio").error ||
          document.querySelector("audio").duration > 0,
      );
      if (await page.evaluate(() => !!document.querySelector("audio").error)) {
        console.warn(
          "LIMIT: Windows WebKit cannot decode local Blob audio. Continuing non-media checks.",
        );
        failed = true;
      }
    } else await ready();
    await page.reload();
    if (limited) await page.waitForSelector("article");
    else await ready();
    assert.equal(await page.textContent("h1"), "<b>Test</b>");
    assert.equal(await page.textContent(".text"), "こんにちは");
    await click("article button:last-child");
    await page.locator("#panel textarea").first().fill("こんばんは");
    await click("#panel .primary");
    await page.waitForSelector("#dialog:not([open])", { state: "attached" });
    assert.equal(await page.textContent(".text"), "こんばんは");
    const download = page.waitForEvent("download");
    await click("#exportCourse");
    const saved = JSON.parse(
      await readFile(await (await download).path(), "utf8"),
    );
    assert.equal(saved.tracks[0].lines[0].text, "こんばんは");
    await click("#stats");
    assert.equal(await page.locator(".heat span").count(), 84);
    await click("#close");
    if (name === "chromium") {
      await click("#add");
      await page.locator("#panel>button").nth(2).click();
      saved.id = "imported";
      saved.title = "Restored";
      saved.tracks[0].refs = ["page.png"];
      await page.locator("#panel input[type=file]").setInputFiles([
        {
          name: "course.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify(saved)),
        },
        {
          name: "intro.wav",
          mimeType: "audio/wav",
          buffer: await readFile("site/example/intro.wav"),
        },
        {
          name: "page.png",
          mimeType: "image/png",
          buffer: await page.screenshot(),
        },
      ]);
      await click("#panel .primary");
      await page.waitForFunction(
        () => document.querySelector("#trail").textContent === "Restored",
      );
      await ready();
      await click("#refs");
      await page.waitForFunction(
        () => document.querySelector(".viewer img")?.naturalWidth > 0,
      );
      await click("#close");
    }
    if (name === "chromium" || name === "msedge") {
      for (const entry of [
        "site/index.html",
        "dist/index.html",
        existsSync("site/local-library.svg")
          ? ".local/demo.html"
          : ".local/Japanese-Shadowing.html",
      ]) {
        const offline = await browser.newPage();
        offline.setDefaultTimeout(6000);
        offline.on("pageerror", (error) => errors.push(error.message));
        offline.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });
        const target = pathToFileURL(entry);
        if (entry === "site/index.html") target.search = "?demo";
        await offline.goto(target.href);
        await offline.waitForFunction(
          () => document.querySelector("audio").duration > 0,
        );
        assert.equal(await offline.locator("article").count(), 3);
        assert.equal(await offline.locator(".track").count(), 2);
        await offline.click("#play");
        await offline.waitForFunction(
          () => document.querySelector("audio").currentTime > 0.1,
        );
        await offline.click("#next");
        await offline.waitForFunction(
          () =>
            document.querySelector("audio").duration < 4 &&
            !document.querySelector("audio").paused,
        );
        await offline.close();
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      limited ? "Completed Windows WebKit checks (see limits)" : "PASS",
      name,
      browser.version(),
    );
  } catch (e) {
    failed = true;
    console.error(name, e.message, e.stack?.split("\n").slice(-2));
    if (page && !page.isClosed())
      console.error(
        await page
          .evaluate(() => {
            const a = document.querySelector("#audio");
            return JSON.stringify({
              currentTime: a?.currentTime,
              seeking: a?.seeking,
              readyState: a?.readyState,
              errorCode: a?.error?.code,
              errorMessage: a?.error?.message,
              paused: a?.paused,
              dialog: document.querySelector("#dialog")?.open,
              submitting: document.querySelector("#panel .primary")?.disabled,
              toast: document.querySelector("#toast")?.textContent,
              focused: document.activeElement?.tagName,
            });
          })
          .catch(() => "Page closed"),
      );
  } finally {
    await browser?.close();
  }
}
srv.close();
if (failed) process.exitCode = 1;
