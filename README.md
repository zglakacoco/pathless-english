# Pathless English · 无径英语

Source of https://pathless-english-demo.kyleforarsenal.chatgpt.site/

## Development

Requires Node.js. No package installation is required for the included build and tests.

```sh
node scripts/build.mjs
node scripts/test.mjs
```

- `site-assets/`: frontend HTML, CSS, JavaScript and images.
- `worker/`: server code and lesson content.
- `drizzle/`: database migration definitions; no live records included.
- `.openai/hosting.json`: existing Sites project and storage binding configuration.
- `MAINTENANCE.md`: implementation and validation notes.

## Collaboration

Use a separate branch for each change and submit a pull request or patch. Keep secrets, local environment files and learner records out of Git. Codex integrates reviewed changes and publishes through the existing Sites project. A GitHub push alone does not deploy this site.

Current public source baseline: Sites v56, commit `6218cd03239645575202714b621a72f0d7183252`, built from GitHub `9b92f8e126cd6532a9e60caf9ac141ecd57bc950`. The public build uses demo profiles, an empty private lesson archive and an optional deployment-only OWNER_EMAIL. Vocabulary.com guides are included under separate authorization.
