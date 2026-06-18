#!/usr/bin/env bash
# ============================================================
#  One-shot script — clean any broken .git from earlier attempts,
#  init a fresh repo, commit, and push to
#  git@github.com:AlexOrd/diploma-26-hotels.git
#
#  Run from inside the grandstay folder on your Mac:
#    bash push-to-github.sh
#
#  Requires: git + an SSH key registered with your GitHub account
#  (https://github.com/settings/keys). Test with:  ssh -T git@github.com
# ============================================================
set -euo pipefail

cd "$(dirname "$0")"

echo "→ Removing any existing .git (clean slate)…"
rm -rf .git

echo "→ Initializing a fresh git repository…"
git init -b main

echo "→ Staging all files…"
git add .

echo "→ Creating initial commit…"
git -c user.email="alex.ordynski@sysaid.com" -c user.name="Alex Ordynski" \
    commit -m "Initial commit: GrandStay hotel management (React + Ant Design + Express + PostgreSQL + Docker)"

echo "→ Adding remote and force-pushing…"
git remote add origin git@github.com:AlexOrd/diploma-26-hotels.git
git push -u origin main --force

echo ""
echo "✓ Pushed to https://github.com/AlexOrd/diploma-26-hotels"
