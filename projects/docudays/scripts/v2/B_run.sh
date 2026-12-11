#!/bin/bash
# usage: scripts/v2/B_run.sh scripts/v2/B_<state>.js — prepends B__common.js, then ../../run.sh adds lib.js + dd.init()
DIR="$(cd "$(dirname "$0")" && pwd)"
TMP=$(mktemp /tmp/ddB_XXXX).js
{ cat "$DIR/B__common.js"; cat "$1"; } > "$TMP"
"$DIR/../../run.sh" "$TMP"
rm -f "$TMP"
