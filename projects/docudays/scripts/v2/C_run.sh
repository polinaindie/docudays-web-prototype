#!/bin/bash
# usage: C_run.sh C_<стан>.js — додає C__common.js і запускає через run.sh
DIR="$(cd "$(dirname "$0")" && pwd)"
TMP=$(mktemp /tmp/ddc_XXXX).js
{ cat "$DIR/C__common.js"; cat "$1"; } > "$TMP"
bash "$DIR/../../run.sh" "$TMP"; rm -f "$TMP"
