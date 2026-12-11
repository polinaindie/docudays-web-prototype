#!/bin/bash
DIR="$(cd "$(dirname "$0")" && pwd)"
TMP=$(mktemp /tmp/ddb_XXXX).js
{ cat "$DIR/b_common.js"; cat "$1"; } > "$TMP"
"$DIR/run.sh" "$TMP"
rm -f "$TMP"
