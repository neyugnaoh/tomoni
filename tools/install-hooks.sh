#!/bin/sh
# One-time per clone: use the versioned hooks in .githooks/ (git doesn't do this automatically).
cd "$(dirname "$0")/.." && git config core.hooksPath .githooks && chmod +x .githooks/* && echo "hooks installed (core.hooksPath=.githooks)"
