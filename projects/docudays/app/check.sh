#!/bin/bash
# Перевірка компіляції Swift-коду на macOS (без Xcode): bash check.sh [extra.swift…]
cd "$(dirname "$0")/Docudays.swiftpm"
find . -name '*.swift' ! -name Package.swift -print0 | xargs -0 swiftc -typecheck -target arm64-apple-macos14 -parse-as-library "$@" 2>&1 | grep -E 'error|warning: (unused|var)' | head -${LIMIT:-40}
