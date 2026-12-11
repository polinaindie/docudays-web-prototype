#!/bin/bash
# usage: E_run.sh E_<state>.js — prepends E__common.js, then run.sh (lib + init)
D="$(cd "$(dirname "$0")" && pwd)"
T=$(mktemp /tmp/dde_XXXX).js
cat "$D/E__common.js" "$1" > "$T"
"$D/../../run.sh" "$T"; rm -f "$T"
