# Migration runbook: ChatGPT Sites → Cloudflare Pages (GitHub auto-deploy)

Status: audit complete, deploy artifacts prepared on branch `muse/pages-migration-prep`.
Nothing in this branch changes application code or the existing Sites deployment.

## Recommendation

**Cloudflare Pages**, deploying from the GitHub repo on every push to `main`.
It is the only candidate where the existing server code ports almost unchanged,
because ChatGPT Sites already runs this codebase on Cloudflare-shaped primitives:
`.openai/hosting.json` declares a D1 binding named `DB`, and `worker/index.js` is a
standard `export default { fetch(request, env) }` handler using `env.DB.prepare(...)`
— exactly the Pages Functions / D1 API. Vercel and Netlify have no D1, so the data
layer would need a rewrite; GitHub Pages cannot run server code at all.

## Audit findings

### Build shape

- `node scripts/build.mjs` inlines **all** of `site-assets/` (21 MB: HTML/CSS/JS/JSON,
  17 JPGs, one 4.9 MB MP4) as base64/UTF-8 strings into a single script,
  `dist/server/index.js` (24.5 MB, ~12.0 MB gzipped), prepended to
  `worker/yize-lessons.js` + `worker/index.js`. There is no static output directory.
- The result is **not** a purely static site: it is one Worker script that serves the
  embedded assets itself and implements the API below.
- **Blocker for a naive Workers deploy:** Cloudflare Workers script-size limits are
  1 MB (free) / 10 MB (paid), measured compressed. The 12 MB bundle exceeds both, so
  the Sites bundle cannot be uploaded to Workers as-is. Pages avoids the limit
  entirely: assets are served as files (largest single file 4.9 MB < 25 MB Pages
  limit) and only the small adapter script runs as code.

### Server-side capabilities — all implemented in repo code (`worker/index.js`)

| Capability | Where | Storage / dependency |
|---|---|---|
| Student email login (email + 40-char secret, create/login/select/remove, per-device sessions, ≤6 accounts per browser) | `POST /api/learner` | D1 rows `credential:<sha256>`, `session:<sha256>`; `__Host-pl-*` cookies. **Repo code, not Sites** — ports unchanged. |
| Account isolation ("old tab" check: writes carry the account id and are rejected with 412 after an account switch; per-account revision counter, 409 on conflict) | `POST /api/workspace?role=student\|teacher` (`site-assets/sync.js` client) | D1 table `workspace_state(user_id, data, revision)` — schema in `drizzle/0000_workspace_state.sql` |
| Per-account data sync for 词汇学习档案 / 精读 profiles / all `pathless-*` local state | same endpoint; state is mirrored into `window.__PATHLESS_BOOT__` on page load | D1, payload ≤ 800 KB, keys must start with `pathless-` |
| Online dictionary fallback (proxies freedictionaryapi.com, 5.5 s timeout, in-memory cache) | `GET /api/dictionary?word=` (`site-assets/word-tools.js` client, which also falls back to calling the API directly from the browser) | none |
| Teacher demo-student seed + prepared lessons injection | boot block in `worker/index.js` | only when the request identity's email equals env `OWNER_EMAIL`; lessons come from `worker/yize-lessons.js` (empty public fixture; real content is provisioned privately on Sites) |
| Static delivery incl. MP4 Range streaming | worker's ASSETS map | replaced on Pages by the asset server (see adapter) |

Frontend `fetch(` catalogue (complete): `POST /api/workspace`, `POST /api/learner`,
`GET /api/dictionary`, plus static `GET /word-levels.json` and the lexicon shards.
No other backend URLs exist in the frontend.

### Sites-specific dependencies (what does *not* port automatically)

1. **Teacher identity comes from the Sites gateway.** `worker/index.js` reads
   `oai-authenticated-user-id` / `oai-authenticated-user-email` headers, which only
   the ChatGPT Sites gateway injects. On any plain host these headers are absent, so:
   - the **teacher workspace (`?role=teacher`) has no sign-in path** — page loads get
     `signedIn:false` and `/api/workspace?role=teacher` returns 401;
   - the `OWNER_EMAIL` seed/prepared-lessons block never triggers.
   The **student side is unaffected**: learner sessions are read from cookies by the
   worker itself. Scope of a first migration: everything student-facing works
   (learner login, sync, dictionary, all content); the teacher entry stays
   signed-out until a small follow-up change lets the repo's own `/api/learner`
   login also serve the teacher entry (the endpoint is already platform-neutral;
   teacher page loads currently never consult the session cookies). That change is
   deliberately *not* in this prep branch.
2. **Live data is not in the repo.** The Sites D1 database holds the real
   `workspace_state` rows (learner credentials are stored as hashes, plus all synced
   student records). The repo only has the schema. Unless GPT/the Sites platform can
   export that database, the new host starts with an **empty database**: existing
   students would sign in fresh (their email+secret creates a new account) and synced
   records would not carry over. Local (same-browser) records are unaffected.
   **Decision for Kyle:** ask GPT whether a `workspace_state` export is possible
   before cutover; if yes, import it into the new D1 before switching traffic.
3. **`.openai/hosting.json`** (Sites project id + bindings) is ignored by Cloudflare;
   it stays in the repo so the Sites deployment keeps working until cutover.
4. **Public substitutions stay as-is:** the repo's demo profile (`boquan` demo
   learner) and the empty `yizeLessons` fixture are what a Pages deploy will serve;
   the private lesson archive remains Sites-only unless provisioned separately.
5. `OWNER_EMAIL` is a deployment-only env var (optional). Set it in the Pages
   dashboard, not in git.

### Platform comparison for this codebase

| | Cloudflare Pages | Vercel | Netlify | GitHub Pages |
|---|---|---|---|---|
| Auto-deploy on push to `main` | yes (GitHub app) | yes | yes | yes (static only) |
| Runs the existing worker | yes — adapter generated from unmodified sources; D1 binding name/API identical | no — no D1; DB layer rewrite (Postgres/Turso) + runtime adapter | no — no D1; DB rewrite | no server code at all |
| Login / sync / dictionary API | all port | only after rewrite | only after rewrite | impossible without an external backend |
| Free tier fit | ample: unlimited static requests, 100k function invocations/day, D1 free 500 MB / 5M reads/day | adequate for static, but moot given rewrite | similar | static only |
| Mainland China access | **not guaranteed** — overseas anycast, `pages.dev` is often slow/unreachable; a custom domain helps somewhat | `vercel.app` frequently blocked | similar blocking reports | often slow/blocked |

Honest note on China: **none** of these hosts guarantees mainland accessibility —
that still requires a custom domain plus ICP 备案 and (for real reliability)
mainland hosting, which is the separate later step Kyle already has planned.
Among the four, Cloudflare with a custom domain is generally the least bad;
treat the Pages URL as the working deployment first and the China fix as phase 2.

## What is already prepared (this branch)

- `scripts/build-pages.mjs` — generates `pages-dist/`: a verbatim copy of
  `site-assets/` plus `_worker.js`, an adapter produced from the **unmodified**
  `worker/` sources. The only transformation replaces the in-memory ASSETS map
  with the Pages `env.ASSETS` binding (two anchored replacements; the script
  throws if the worker changes shape, so it cannot silently drift). All API
  logic, boot injection and D1 access are byte-for-byte the worker's own code.
- `scripts/test-pages.mjs` — smoke test against the generated adapter with a stub
  ASSETS binding and mock D1: static passthrough, boot injection, anonymous
  workspace write → 401, learner create → login → workspace save → reload
  roundtrip, cross-account write → 412. **All checks pass**, and the existing
  `node scripts/build.mjs` + `node scripts/test.mjs` still pass unchanged.
- `wrangler.toml` — Pages config: build output `pages-dist`, D1 binding `DB`
  (database id is a placeholder for Kyle, see below).
- `pages-dist/` added to `.gitignore` (build output, like `dist/`).

## Only Kyle can do (accounts & dashboards)

1. Create a Cloudflare account (free) if none exists.
2. Create the D1 database: dashboard → Storage & Databases → D1 → Create
   (name: `pathless-english`), or `npx wrangler d1 create pathless-english`.
   Put the returned database id into `wrangler.toml` (replace
   `REPLACE_WITH_D1_DATABASE_ID`) and commit that, or set the binding in the
   dashboard instead.
3. Apply the schema once: dashboard D1 console, paste
   `drizzle/0000_workspace_state.sql`, or
   `npx wrangler d1 execute pathless-english --remote --file=drizzle/0000_workspace_state.sql`.
4. Create the Pages project: dashboard → Workers & Pages → Create → Pages →
   Connect to Git → select `zglakacoco/pathless-english`, production branch
   `main`, build command `node scripts/build-pages.mjs`, build output
   directory `pages-dist`. (This installs the Cloudflare GitHub app on the repo.)
5. In the Pages project settings, confirm the D1 binding `DB` → the database
   from step 2, and optionally add the env var `OWNER_EMAIL` = teacher email.
6. First deploy happens automatically on connect (and on every later push to
   `main`). Note the assigned `*.pages.dev` URL — it replaces
   `pathless-english-demo.kyleforarsenal.chatgpt.site` as the live address
   unless/until a custom domain is attached (custom domain: Pages project →
   Custom domains; a domain on Cloudflare DNS attaches in minutes, but mainland
   reliability still needs the 备案 step Kyle has planned).
7. Before announcing the new address: decide the live-data question (finding 2
   above) — export from Sites if GPT can provide one, else accept a fresh start.
8. Keep the Sites deployment untouched until the Pages version is verified;
   Sites remains the rollback path. After cutover, update README's baseline
   note and AGENTS.md's release flow (GitHub push *becomes* the deploy).

## Sequencing: when to flip

PRs #16 (book/article examples), #17 (listening dictation) and #18 (Phase 1
question bank) are open against `main` and unmerged.

- **Recommended: merge #16/#17/#18 first, then connect Pages.** The new host
  launches with the full current feature set, and the "first deploy" verification
  (login, sync, dictionary, examples) covers everything at once.
- Acceptable alternative: connect Pages now. Because every push to `main`
  auto-deploys, the merges simply roll out when they land — the only cost is
  verifying twice. Do **not** cut over the *address* students use until the
  merges are in and the data question (step 7) is decided.

## Follow-ups after cutover (not in this branch)

- Teacher sign-in on the new host: extend the learner-login session check to
  teacher page loads (small, self-contained change to `worker/index.js`), then
  `OWNER_EMAIL` seeding works as before.
- Retire `.openai/hosting.json` and the Sites publish step once Pages is stable.
- Custom domain + 备案 for mainland access (separate project).
