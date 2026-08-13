# Nearby — check in, meet who's actually there

A dating app built around real-world presence instead of profile-swiping.

- Check into a spot (bar, cafe, park, club...) to let other people at that spot know you're there.
- Anyone else checked into the same spot gets matched with you automatically.
- Once matched, you have **48 hours** to message each other and trade contact info (phone/Instagram/etc.) to keep talking outside the app. If neither of you trades info in time, the match disappears for good.

## Stack

- **Backend**: Node.js + Express + SQLite (`better-sqlite3`), JWT auth. Zero external services to stand up.
- **Frontend**: React + Vite, plain CSS (no UI framework), polling-based chat.

## Project layout

```
backend/    Express API + SQLite database
frontend/   React single-page app
```

## Running locally

### 1. Backend

```bash
cd backend
npm install
npm run seed   # adds a handful of sample spots
npm run dev    # starts the API on http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev    # starts the app on http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:4000`, so just open `http://localhost:5173` once both are running.

## How the core mechanic works

1. `POST /api/checkins` checks the current user into a spot. This auto-checks them out of any spot they were previously in, then looks at everyone else currently checked into the destination spot.
2. For every other person present, a `match` row is created (unless a live match between that pair already exists) with `expires_at = now + 48 hours`.
3. `GET /api/matches` returns each match with `isExpired` computed from `expires_at`.
4. Sending a message (`POST /api/matches/:id/messages`) is rejected with `410 Gone` once the match has expired — the conversation is still viewable, but no new messages can be sent, and matches disappear from the recipient's list.
5. A separate, shorter timer (`CHECKIN_DURATION_HOURS`, default 3h) controls how long a check-in stays visible to others at a spot, so "who's here" doesn't show people who left hours ago.

Both durations are configured in `backend/src/config.js`.

## Notable design choices

- **No push/websocket dependency**: chat polls every few seconds and the countdown timer ticks client-side off the match's `expires_at` timestamp, so the whole stack runs without any extra infrastructure.
- **SQLite**: no database server to provision; the file lives at `backend/data/app.db` (gitignored) and is created automatically on first run.
- **Matches are a stable pair**: re-checking into the same spot with someone you already have a live match with does not spam a new match — it only creates a fresh one once the previous match has expired.
