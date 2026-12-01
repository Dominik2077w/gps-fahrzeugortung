#!/usr/bin/env bash
# 截图核对：./shot.sh <节拍号> <输出名> [额外URL参数]
# 例：./shot.sh 38 shots/10-welt.png
set -euo pipefail
port="${PORT:-5199}"
c="$1"
out="$2"
extra="${3:-}"
url="http://localhost:${port}/?instant&c=${c}${extra}"
tmpdir="$(mktemp -d)"
tmp="$tmpdir/raw.png"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1600,987 --virtual-time-budget=3000 \
  --screenshot="$tmp" "$url" >/dev/null 2>&1
python3 - "$tmp" "$out" <<'PY'
import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src)
# 无头窗口高 987，实际内容 900，顶部有 44px 的偏差
im.crop((0, 44, 1600, 944)).save(dst)
print(dst, im.size)
PY
rm -rf "$tmpdir"
