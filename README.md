# Japanese Shadowing

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Practice a Japanese interview or bring your own audio. Listen without a script, read at your own pace, then shadow a sentence and compare your take with the original. The interface works in Chinese, Japanese and English independently of course language. No login or cloud API.

[Open Japanese Shadowing](https://cryptojoker2st.github.io/japanese-shadowing/) · [Try the two short examples](https://cryptojoker2st.github.io/japanese-shadowing/?demo)

The main site opens the interview course with 55 original MP3s, 66 reference scans and multilingual transcripts. Sentence boundaries are left unset where the source lacks timing. The software license excludes this course. See [content rights](docs/RIGHTS.md) before copying or hosting any material.

![Desktop](docs/screens/desktop.png)

<img alt="Mobile" width="310" src="docs/screens/mobile.png">

## Practice

- Set 0.5–2× speed, seek by five seconds, mark A and B, repeat a sentence or track, continue in order and resume where you stopped.
- Show original text, kana and translation independently. Edit cues with the playhead. Unknown timestamps stay blank.
- Record with permission on HTTPS or localhost, preferably with headphones. Play the original followed by your take. The latest take per track lasts until reload.
- Search and filter by chapter, topic, completion or favorite. Track play starts, listening time, recent history and a 12-week heatmap. Press **?** for keyboard shortcuts.

## Install and develop

Extract the full folder, then double-click `site/index.html` in the source tree or `index.html` in the static archive. Keep the scripts and examples together. Use `Japanese-Shadowing.html` to carry a single file. After changing source modules or demo files, run `npm run file-entry` to refresh the local script.

Use Node.js 24 with npm. Run these commands from the repository root for the full course. The portable single file and direct file launch use the short examples. Restart the local server after source changes. The runtime is static HTML, CSS and JavaScript.

~~~sh
npm ci --ignore-scripts
npm start
~~~

[http://127.0.0.1:4173/](http://127.0.0.1:4173/)

~~~sh
npm run lint
npm run typecheck
npm test
npm run build
npm run offline
npx playwright install chromium firefox webkit
npm run e2e
~~~

The static output is `dist/`. Open `.local/Japanese-Shadowing.html` for the self-contained build. File URL storage and microphone support vary by browser. Use the local server for dependable access.

## Bring a course

Choose **Library → Add materials → New course**. Supply a course, chapter and track name. Attach audio, optional PDF or images, and Markdown, TXT, JSON, LRC, SRT or VTT. Use **Edit** next to the transcript to change a track, or a pencil on a row to set seconds, kana and translation. Import an extracted legacy folder privately through **Legacy folder**.

[Course v1](site/example/course.json) contains an ID, title and tracks with local filenames and cue arrays. [Format and backup guide](docs/FORMAT.md). Export course JSON and activity separately. To restore, import the JSON with matching media, then restore progress. Keep the original media. Browser storage is scoped to the origin and can be cleared.

## Deployment

Use a fresh Vercel project with the repository root, Other preset, Node 24, `node scripts/build.js`, output `dist` and no environment variables. Verify a preview before attaching domains. See [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json).

For GitHub Pages, select GitHub Actions under Settings → Pages. The workflow runs on pushes to main or by manual dispatch. All asset paths are relative. See [Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Rights & privacy

[MIT](LICENSE) applies only to code and accompanying software documentation the authors can license. [Course and example terms, privacy and audit limits](docs/RIGHTS.md) apply separately. Imported files and microphone recordings stay on the device. [Contributing](CONTRIBUTING.md).
