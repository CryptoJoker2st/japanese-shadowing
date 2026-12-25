# Contributing

Use Node 24 and a topic branch. Run `npm ci --ignore-scripts`, then `npx playwright install chromium firefox webkit`. Follow [the checks](AGENTS.md). Format touched JS with Prettier. Include tests for parsers, playback and migrations. Check keyboard focus and both themes at narrow and wide sizes.

Submit only original or independently cleared contributions. Describe any licensing conditions. Replace personal examples with minimal invented data. Exclude recordings and storage exports from issues, logs and pull requests. Report sensitive problems privately to the maintainer before sharing reproduction details. CI reads the repository and does not deploy.
