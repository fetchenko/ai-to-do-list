#!/usr/bin/env bash
set -Eeuo pipefail

supabase_was_running=false

if supabase status >/dev/null 2>&1; then
  supabase_was_running=true
fi

cleanup() {
  if [[ "$supabase_was_running" == false ]]; then
    supabase stop --no-backup || true
  fi
}

trap cleanup EXIT

supabase start
supabase db reset
supabase test db
