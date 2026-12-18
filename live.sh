#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/server"
PY="$PWD/.venv/bin/python"

if ! "$PY" -c "import flask_migrate" 2>/dev/null; then
  echo "Run ./start.sh once first, so the server packages are installed."
  exit 1
fi

echo "This changes the ONLINE portal."
echo "  1  Change every password and keep the records"
echo "  2  Replace all online records with fresh demo data and a new password"
read -r -p "Type 1 or 2: " CHOICE
case "$CHOICE" in
  1) ;;
  2)
    read -r -p "This erases everything online. Type ERASE to go on: " SURE
    [ "$SURE" = "ERASE" ] || { echo "Stopped. Nothing was changed."; exit 1; }
    ;;
  *) echo "Stopped. Nothing was changed."; exit 1 ;;
esac

echo "Copy DATABASE_URL from Render: sak-portal-api, then Environment."
read -r -s -p "Paste it here (it stays hidden) and press Enter: " DATABASE_URL
echo
case "$DATABASE_URL" in
  postgres://*|postgresql://*) ;;
  *) echo "Stopped: that is not a database address. Nothing was changed."; exit 1 ;;
esac

export DATABASE_URL FLASK_APP=wsgi.py PYTHONWARNINGS=ignore
if ! "$PY" -c "from app.config import database_url; import sqlalchemy; sqlalchemy.create_engine(database_url(), connect_args={'connect_timeout': 20}).connect().close()" 2>/dev/null; then
  echo "Stopped: could not reach the online database. Check the address you copied. Nothing was changed."
  echo "If Render shows an internal address, copy the external one from your database provider."
  exit 1
fi
echo
echo "Type the password you want for every demo account, or just press Enter for a random one."
echo "It needs at least 8 characters, with both letters and numbers. Nothing shows while you type."
while true; do
  read -r -s -p "Password: " DEMO_PASSWORD
  echo
  if [ -z "$DEMO_PASSWORD" ]; then
    DEMO_PASSWORD="$("$PY" -c "import secrets; letters = 'abcdefghjkmnpqrstuvwxyz'; print('-'.join(''.join(secrets.choice(letters) for _ in range(4)) for _ in range(3)) + str(secrets.randbelow(90) + 10))")"
    CHOSEN=no
    break
  fi
  PROBLEM="$(DEMO_PASSWORD="$DEMO_PASSWORD" "$PY" -c "import os; from app.utils.accounts import password_problem; print(password_problem(os.environ['DEMO_PASSWORD']) or '')")"
  if [ -n "$PROBLEM" ]; then
    echo "$PROBLEM. Try again."
    continue
  fi
  read -r -s -p "Type it again: " AGAIN
  echo
  if [ "$AGAIN" = "$DEMO_PASSWORD" ]; then
    CHOSEN=yes
    break
  fi
  echo "The two did not match. Try again."
done
export DEMO_PASSWORD

"$PY" -m flask db upgrade
if [ "$CHOICE" = "2" ]; then
  echo "Loading fresh demo data. This can take several minutes, please wait..."
  REPLACE_ONLINE_DATA=yes "$PY" seed.py
else
  "$PY" -m flask change-all-passwords
fi

echo
if [ "$CHOSEN" = "yes" ]; then
  echo "Done. Every demo account now uses the password you typed."
else
  echo "New online password for every demo account: $DEMO_PASSWORD"
  echo "Save it in your password manager now. It is not stored anywhere else."
fi
