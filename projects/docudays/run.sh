#!/bin/bash
# usage: run.sh script.js   — prepends lib.js + dd.init(), executes in Figma via figmosha
DIR="$(cd "$(dirname "$0")" && pwd)"
TMP=$(mktemp /tmp/dd_XXXX).js
{ cat "$DIR/lib.js"; echo "await dd.init();"; cat "$1"; } > "$TMP"
cd "$DIR/../.." && .venv/bin/python figmosha.py exec --file "$TMP"
rm -f "$TMP"
