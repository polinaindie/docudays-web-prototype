#!/bin/bash
# Перевірка компіляції однієї команди: bash check_team.sh A   (Core + App + Screens/A + заглушки інших екранів)
T=$1; D="$(cd "$(dirname "$0")" && pwd)"; P="$D/Docudays.swiftpm"
TMP=$(mktemp -d); STUB="$TMP/stubs.swift"; echo "import SwiftUI" > "$STUB"
grep '^struct' "$D/stubs.swift.txt" | while read -r line; do
  name=$(echo "$line" | sed -E 's/^struct ([A-Za-z]+).*/\1/')
  grep -rqE "struct $name\b" "$P/Screens/$T" 2>/dev/null || echo "$line" >> "$STUB"
done
cd "$P" && find Core App "Screens/$T" -name '*.swift' -print0 | xargs -0 swiftc -typecheck -target arm64-apple-macos14 -parse-as-library "$STUB" 2>&1 | grep -E 'error|warning' | grep -v '^ ' | head -40
echo "check $T done"
