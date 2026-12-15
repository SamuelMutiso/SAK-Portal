# Success Academy Portal

School portal for parents, teachers, the office, the bursar, the director, drivers, exams and the system owner.

## Run it

```
./start.sh
```

The portal opens at http://localhost:5173. Press Ctrl+C to stop.

## Start again with fresh demo data

```
./start.sh fresh
```

This wipes the local practice database and fills it with new demo records dated from today. The demo logins are printed in the terminal.

## Check it

```
(cd server && .venv/bin/python -m pytest -q)
(cd client && npm run lint && npm run build)
```

## Branches

- `frontend` for `client/`
- `backend` for `server/`
- `testing` combines both
- `main` is for deployment only
