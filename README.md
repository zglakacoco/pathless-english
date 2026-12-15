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

Current public source baseline: Sites v59, commit `a8aae3254941ec6af76036f267255314ede4f95d`. The public build uses demo profiles, an empty private lesson archive and an optional deployment-only OWNER_EMAIL. Vocabulary.com guides are included under separate authorization.


### Sites v59 release notes

Published from GitHub `0119b6c34e3c3bef72b937f104d853c253abd169`. All 36 economics lessons now have four in-lesson checks and two optional challenges. **Existing conceptual review items keyed by `lessonId#index` become invalid. Students will see those old pending concept questions disappear once after the update.** Vocabulary self-tests now remember the learner's choice of 初中基础, 初中提高 or 高中 and allow switching at the top of the page.
