#!/bin/sh
set -eu
npm ci
if [ -n "${ROOT_WORKTREE_PATH:-}" ]; then
  for name in .env.local .env; do
    if [ -f "$ROOT_WORKTREE_PATH/$name" ]; then
      cp "$ROOT_WORKTREE_PATH/$name" "./$name"
    fi
  done
fi
