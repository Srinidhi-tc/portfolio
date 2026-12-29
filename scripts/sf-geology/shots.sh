#!/bin/sh
# Exports prototype screens and boards as 2x PNGs. Needs the dev server on 5173.
#   sh scripts/sf-geology/shots.sh <out folder> name=width,height,path ...
OUT=$(cd "$1" && pwd) || exit 1; shift; TMP=$(mktemp -d)
for j in "$@"; do
  n=${j%%=*}; v=${j#*=}; w=${v%%,*}; v=${v#*,}; h=${v%%,*}; u=${v#*,}
  timeout 60 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=${SCALE:-2} --user-data-dir="$(cygpath -w "$TMP/$n")" --window-size=$w,$h --virtual-time-budget=9000 --screenshot="$(cygpath -w "$OUT/$n.png")" "http://localhost:5173/portfolio/$u" >/dev/null 2>&1 &
  c=$((c+1)); [ $((c%4)) -eq 0 ] && wait
done; wait; rm -rf "$TMP"
