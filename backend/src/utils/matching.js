import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { MATCH_DURATION_HOURS } from '../config.js';

// Matches are stored with a stable (userA, userB) ordering (sorted by id) so the
// UNIQUE(user_a_id, user_b_id) constraint reliably prevents duplicate pairs.
function orderPair(idOne, idTwo) {
  return idOne < idTwo ? [idOne, idTwo] : [idTwo, idOne];
}

const findExistingMatch = db.prepare(
  `SELECT * FROM matches WHERE user_a_id = ? AND user_b_id = ?`
);

const insertMatch = db.prepare(
  `INSERT INTO matches (id, user_a_id, user_b_id, spot_id, created_at, expires_at)
   VALUES (?, ?, ?, ?, datetime('now'), datetime('now', ?))`
);

/**
 * Called whenever a user checks into a spot. Looks at everyone else currently
 * checked into that same spot and creates a fresh 48-hour match for any pair
 * that doesn't already have a live (non-expired) match together.
 * Expired matches between the same two people are allowed to be recreated,
 * since a new run-in at a spot is a new chance to connect.
 */
export function createMatchesForCheckin({ userId, spotId, otherUserIds }) {
  const created = [];
  for (const otherId of otherUserIds) {
    if (otherId === userId) continue;
    const [a, b] = orderPair(userId, otherId);
    const existing = findExistingMatch.get(a, b);
    if (existing && new Date(existing.expires_at + 'Z') > new Date()) {
      continue; // already have a live match with this person
    }
    if (existing) {
      db.prepare('DELETE FROM matches WHERE id = ?').run(existing.id);
    }
    const id = uuidv4();
    insertMatch.run(id, a, b, spotId, `+${MATCH_DURATION_HOURS} hours`);
    created.push(id);
  }
  return created;
}
