#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null 2>&1 || ! node -e "require('node:sqlite')" 2>/dev/null; then
  echo '需要已有的 Node.js 运行环境和内置 node:sqlite。推荐 Node.js 24。没有安装任何软件。'
  exit 1
fi
echo '正在构建 Pathless 本机课堂。请保留本窗口，按 Control+C 停止。'
node scripts/build.mjs
export OPEN_DEMO=1
exec node scripts/classroom-demo.mjs
