#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
ROOT="$PWD"
VENV="$ROOT/server/.venv"
PY="$VENV/bin/python"
HEALTHY="import pyexpat, ssl, sqlite3, venv"

if [ "$1" = "fresh" ]; then
  if [ -n "$DATABASE_URL" ] || grep -q "^DATABASE_URL=." server/.env 2>/dev/null; then
    echo "Stopped: DATABASE_URL is set. Fresh demo data is only for the local practice database."
    exit 1
  fi
fi

make_environment() {
  rm -rf "$VENV"
  if python3.11 -c "$HEALTHY" 2>/dev/null; then
    python3.11 -m venv "$VENV"
    return
  fi
  echo "The Python 3.11 on this computer is missing or damaged, so the portal will use its own copy."
  if ! command -v uv >/dev/null; then
    if ! command -v brew >/dev/null; then
      echo "Install uv first, then run this again: https://docs.astral.sh/uv/getting-started/installation/"
      exit 1
    fi
    HOMEBREW_NO_AUTO_UPDATE=1 brew install uv
  fi
  uv venv --python-preference only-managed --python 3.11 --seed "$VENV"
}

install_packages() {
  local list
  list="$(mktemp)"
  "$PY" - "$ROOT/server/Pipfile.lock" > "$list" <<'PYTHON'
import json
import sys

lock = json.load(open(sys.argv[1]))
for name, item in {**lock["develop"], **lock["default"]}.items():
    marker = f" ; {item['markers']}" if item.get("markers") else ""
    hashes = "".join(f" --hash={value}" for value in item["hashes"])
    print(f"{name}{item['version']}{marker}{hashes}")
PYTHON
  "$PY" -m pip install -q --disable-pip-version-check -r "$list"
  rm -f "$list"
}

if ! "$PY" -c "$HEALTHY, flask_migrate, flask_limiter, pytest" 2>/dev/null; then
  echo "Installing the server packages. This happens once and takes a few minutes..."
  make_environment
  install_packages
  echo "Server packages are ready."
fi
if ! (cd client && npm ls --depth=0 >/dev/null 2>&1); then
  echo "Updating the screen packages..."
  (cd client && npm ci --no-fund --no-audit)
fi

if [ "$1" = "fresh" ] && ! grep -q "^DEMO_PASSWORD=." server/.env 2>/dev/null; then
  NEW_PASSWORD="$("$PY" -c "import secrets; letters = 'abcdefghjkmnpqrstuvwxyz'; print('-'.join(''.join(secrets.choice(letters) for _ in range(4)) for _ in range(3)) + str(secrets.randbelow(90) + 10))")"
  [ ! -s server/.env ] || [ -z "$(tail -c 1 server/.env)" ] || echo >> server/.env
  echo "DEMO_PASSWORD=$NEW_PASSWORD" >> server/.env
  echo "Made a new practice password and saved it in server/.env"
fi

cd server
export FLASK_APP=wsgi.py
"$PY" -m flask db upgrade
if [ "$1" = "fresh" ]; then
  echo "Replacing the local practice database with fresh demo data..."
  "$PY" seed.py
fi
"$PY" -m flask run --port 5001 &
API=$!
trap 'kill $API 2>/dev/null' EXIT
cd ../client
npm run dev
