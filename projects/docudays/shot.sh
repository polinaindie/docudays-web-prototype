#!/bin/bash
# usage: shot.sh <nodeId> <out.png> [scale]
OUT="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
cd "$(dirname "$0")/../.." && .venv/bin/python figmosha.py exec "const n=await figma.getNodeByIdAsync('$1'); return figma.base64Encode(await n.exportAsync({format:'PNG',constraint:{type:'SCALE',value:${3:-1}}}))" | grep -o 'iVBOR[A-Za-z0-9+/=]*' | head -1 | base64 -d > "$OUT"
