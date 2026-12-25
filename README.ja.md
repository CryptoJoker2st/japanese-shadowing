# Japanese Shadowing シャドーイング練習室

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

面接の自己紹介や好きな教材で日本語を練習できます。まず音声を聞き、文章を読んでから、声に出してお手本と比べます。中国語・日本語・英語の表示を切り替えても、教材の言語は変わりません。ログインや外部 API は不要です。

[面接の音声で練習する](https://cryptojoker2st.github.io/japanese-shadowing/) · [短いサンプルを試す](https://cryptojoker2st.github.io/japanese-shadowing/?demo)

公開版には面接の音声 55 本、教材画像 66 枚、多言語のテキストがあります。時刻がない文は手動で設定できます。教材は MIT ライセンスの対象外です。[権利に関する説明](docs/RIGHTS.md)をご確認ください。端末で全教材を使う場合は npm start で起動してください。単一ファイルと直接起動の標準版には短いサンプルが入っています。

![Desktop](docs/screens/desktop.png)

<img alt="Mobile" width="310" src="docs/screens/mobile.png">

## 主な機能

- 0.5〜2 倍速、5 秒送り・戻し、A–B 区間、文ごと・曲ごとのリピート、連続再生、再生位置の保存。
- 原文・読み方・訳文を個別に表示。時刻がない場合は手動で設定できます。ショートカットは **?** で確認できます。
- HTTPS または localhost でマイクを許可して録音。イヤホンの使用をおすすめします。お手本と録音を順番に再生できます。各トラックの最新の録音は再読み込みで消えます。
- チャプター・テーマ・お気に入り・完了状況で絞り込み。再生回数、累計時間、履歴、12 週間の学習状況を表示。

## インストールと開発

フォルダ全体を解凍し、ソース版の `site/index.html` または静的配布版の `index.html` をダブルクリックしてください。スクリプトとサンプルは同じ構成で保管してください。単一ファイルで使う場合は `Japanese-Shadowing.html` を開きます。ソースや教材の変更後は `npm run file-entry` でローカル用スクリプトを更新してください。

Node.js 24 と npm を使い、リポジトリのルートで実行します。変更後はサーバーを再起動してください。ブラウザー側は標準の HTML、CSS、JavaScript で動きます。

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

静的ファイルは `dist/` に出力されます。オフラインでは `.local/Japanese-Shadowing.html` を開けます。ファイルからの起動時は保存やマイクに制限があるため、継続利用にはローカルサーバーをおすすめします。

## 教材とバックアップ

「コース一覧 → 教材を追加 → 新規コース」でコース名、チャプター、トラック名を入力します。音声、画像、PDF、Markdown、TXT、JSON、LRC、SRT、VTT に対応しています。トラックは「編集」、文の時刻・読み・訳は鉛筆アイコンから変更します。旧版は解凍したフォルダを端末内で読み込めます。

[コースの例](site/example/course.json)にはバージョン、ID、タイトル、トラックの配列を記述し、メディアはファイル名で指定します。[形式と保存方法](docs/FORMAT.md)。設定と進捗を別々に書き出し、音声と画像も保管してください。復元時は設定と元のファイルを同時に読み込み、学習記録から進捗を復元します。サイトデータを消すと記録も消えます。

## デプロイ

Vercel で新しいプロジェクトを作り、ルートをリポジトリ直下、プリセットを Other、Node 24、ビルドを `node scripts/build.js`、出力先を `dist` に設定します。環境変数は不要です。プレビューを確認してからドメインを設定します。[Vercel の設定](https://vercel.com/docs/project-configuration/vercel-json)。

GitHub Pages は相対パスで動きます。Settings → Pages で GitHub Actions を選ぶと、main へのプッシュ時に自動で公開されます。手動実行も可能です。[Pages の手順](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

## 権利とプライバシー

[MIT](LICENSE) の対象は権限のあるコードと付属ソフトウェア文書です。[サンプルの条件と監査範囲](docs/RIGHTS.md)を確認してください。教材と録音は端末に保存されます。無許可の教材、翻訳、画像、録音を公開しないでください。[貢献方法](CONTRIBUTING.md)。
