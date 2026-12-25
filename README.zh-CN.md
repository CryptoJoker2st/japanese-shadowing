# Japanese Shadowing 影读练习室

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

用日语面试原声练习，也可以导入自己的材料。先隐藏文字听一遍，再阅读、跟读和录音对照。界面可以切换中文、日语和英语，教材原有语言保持不变。无需账号或云端 API。

[进入原声练习室](https://cryptojoker2st.github.io/japanese-shadowing/) · [体验两段短示例](https://cryptojoker2st.github.io/japanese-shadowing/?demo)

线上默认载入 55 条原声、66 张扫描页和多语全文。原资料缺少的逐句时间可自行标注。教材不适用 MIT，复制或重新托管前请参阅[权利说明](docs/RIGHTS.md)。本地运行完整课程请用下方的 npm start。单文件版和普通双击入口提供短示例。

![Desktop](docs/screens/desktop.png)

<img alt="Mobile" width="310" src="docs/screens/mobile.png">

## 练习方式

- 以 0.5 至 2 倍速播放，前后跳转 5 秒，标 A、B 循环，逐句复读、单曲循环或连续播放。自动记忆位置。
- 独立显示原文、假名和译文。没有时间戳时可手动标注。按 **?** 查看快捷键。
- 建议戴耳机，在 HTTPS 或本机服务下授权麦克风。录完后点“原音 → 录音”依次对照。每轨只保留最近一次录音，刷新后清除。
- 按章节、主题、收藏、完成状态筛选，查看播放次数、累计收听时间、历史与近 12 周热力图。

## 安装和本地开发

只想练习时，完整解压后双击源码目录的 `site/index.html` 或静态包的 `index.html` 即可。请保留旁边的脚本和示例目录。只复制一个文件时，请用独立的 `Japanese-Shadowing.html`。修改源码或示例后用 `npm run file-entry` 更新双击版脚本。

使用 Node.js 24 和 npm，在仓库根目录运行。修改源码后重启本地服务。浏览器端使用原生 HTML、CSS 和 JavaScript。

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

静态输出为 `dist/`。可双击 `.local/Japanese-Shadowing.html` 离线使用。文件地址下的存储和麦克风支持因浏览器而异，长期学习建议固定使用上面的本机地址。

## 自定义教材与备份

从“课程库 → 添加资料 → 新建课程”填写课程、章节和音轨名，可添加音频、图片、PDF，以及 Markdown、TXT、JSON、LRC、SRT、VTT。文本栏的“编辑”可更改音轨，每句旁的铅笔可填写原文、假名、译文并截取起止秒数。

旧版用户先解压私人离线包，选择“添加资料 → 旧版文件夹”，指定包含两份 JSON、audio 和 pages 的目录。保留原文件。多语区块单独显示，不自动配对。旧网址的浏览器进度无法跨域自动迁移。

[示例课程](site/example/course.json)使用版本号、稳定 ID、课程名及音轨数组，媒体用本地文件名关联。[格式和备份说明](docs/FORMAT.md)。课程配置与进度分开导出，媒体单独备份。恢复时先将配置和同名媒体一起导入，再从“学习记录”恢复进度。清除站点数据会移除本地记录。

## 部署

在 Vercel 新建独立项目，根目录选仓库根目录，预设 Other，Node 24，构建命令 `node scripts/build.js`，输出 `dist`，不需要环境变量。先检查预览，保留原站及域名。[Vercel 配置说明](https://vercel.com/docs/project-configuration/vercel-json)。

GitHub Pages 支持子路径。在 Settings → Pages 选择 GitHub Actions，推送到 main 时自动部署，也可手动运行。[Pages 工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

## 版权与隐私

[MIT](LICENSE) 仅覆盖有权许可的代码与配套软件文档。示例内容、截图和音频另见[使用条件与审查范围](docs/RIGHTS.md)。个人教材及录音默认不上传。请勿提交未经授权的扫描页、教材文字或录音。[贡献说明](CONTRIBUTING.md)。
