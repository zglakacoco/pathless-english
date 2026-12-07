// Build the Cloudflare Pages deployment directory (pages-dist/).
//
// Why this exists: scripts/build.mjs inlines every asset into one Worker
// script for ChatGPT Sites. That bundle is ~24.5 MB (~12 MB gzipped), which
// exceeds Cloudflare Workers script-size limits (1 MB free / 10 MB paid), so
// it cannot be deployed to Cloudflare as-is. Pages instead serves the files
// in site-assets/ as static assets (no per-file problem: largest is the
// 4.9 MB promo mp4, under the 25 MB Pages file limit) and runs this adapter
// as an advanced-mode _worker.js.
//
// The adapter is GENERATED from the unmodified worker sources
// (worker/yize-lessons.js + worker/index.js). The only transformation is the
// final asset-serving block: the in-memory ASSETS map is replaced by the
// Pages ASSETS binding. All API logic (/api/dictionary, /api/learner,
// /api/workspace, boot injection, D1 access) is carried over byte-for-byte.
// If the anchors below stop matching, this script fails loudly instead of
// emitting a silently wrong adapter — update the anchors with the worker.
import {cpSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';

const lessons = readFileSync('worker/yize-lessons.js', 'utf8');
let worker = readFileSync('worker/index.js', 'utf8');

function replaceOnce(source, anchor, replacement, label) {
  const first = source.indexOf(anchor);
  if (first === -1) throw new Error('build-pages: anchor not found: ' + label);
  if (source.indexOf(anchor, first + 1) !== -1) throw new Error('build-pages: anchor not unique: ' + label);
  return source.slice(0, first) + replacement + source.slice(first + anchor.length);
}

// 1. Non-index paths delegate straight to the Pages asset server (it handles
//    content types, caching and Range requests for the mp4 itself).
//    index.html is fetched as text so the boot-injection block below can run
//    unchanged against `asset.data`.
worker = replaceOnce(worker,
`  const path=url.pathname==='/'?'/index.html':url.pathname;
  const asset=ASSETS[path];
  if(!asset)return new Response('Not found',{status:404});`,
`  const path=url.pathname==='/'?'/index.html':url.pathname;
  if(path!=='/index.html')return env.ASSETS.fetch(request);
  const assetResponse=await env.ASSETS.fetch(new URL('/index.html',request.url));
  if(!assetResponse.ok)return new Response('Not found',{status:404});
  const asset={type:'text/html; charset=utf-8',data:await assetResponse.text()};`,
  'ASSETS map lookup');

// 2. Everything after the index.html block (manual mp4 Range handling and the
//    final in-memory asset return) is unreachable once non-index paths
//    delegate in step 1; drop it and close the handler.
const tailAnchor = "  if(asset.type==='video/mp4'){";
const tailAt = worker.indexOf(tailAnchor);
if (tailAt === -1) throw new Error('build-pages: anchor not found: mp4 block');
if (worker.indexOf(tailAnchor, tailAt + 1) !== -1) throw new Error('build-pages: anchor not unique: mp4 block');
worker = worker.slice(0, tailAt) + '}};\n';

if (worker.includes('ASSETS[')) throw new Error('build-pages: generated adapter still references the ASSETS map');

rmSync('pages-dist', {recursive: true, force: true});
mkdirSync('pages-dist', {recursive: true});
cpSync('site-assets', 'pages-dist', {recursive: true});
writeFileSync('pages-dist/_worker.js', lessons + '\n' + worker);
console.log('build-pages: wrote pages-dist/ (static assets + _worker.js adapter)');
