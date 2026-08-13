import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
export const PORT = process.env.PORT || 4000;
export const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'app.db');

// How long a check-in stays "active" (visible to others at the spot) before it auto-expires.
export const CHECKIN_DURATION_HOURS = 3;

// The core mechanic: once two people are checked into the same spot at the same time,
// they get a match that disappears after this many hours if they don't keep talking outside the app.
export const MATCH_DURATION_HOURS = 48;
