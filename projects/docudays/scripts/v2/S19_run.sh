#!/bin/bash
# usage: scripts/v2/S19_run.sh scripts/v2/S<N>_<slug>.js — prepends S19__flow.js, then ../../run.sh adds lib.js + dd.init()
DIR="$(cd "$(dirname "$0")" && pwd)"
TMP=$(mktemp /tmp/ddS19_XXXX).js
{ cat "$DIR/S19__flow.js"; cat "$1"; } > "$TMP"
"$DIR/../../run.sh" "$TMP"
rm -f "$TMP"
