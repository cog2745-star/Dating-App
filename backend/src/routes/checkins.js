import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { CHECKIN_DURATION_HOURS } from '../config.js';
import { createMatchesForCheckin } from '../utils/matching.js';
import { toPublicUser } from '../utils/publicUser.js';

const router = Router();

router.get('/me', requireAuth, (req, res) => {
  const checkin = db
    .prepare(
      `SELECT c.*, s.name AS spot_name FROM checkins c
       JOIN spots s ON s.id = c.spot_id
       WHERE c.user_id = ? AND c.checked_out_at IS NULL AND c.expires_at > datetime('now')
       ORDER BY c.checked_in_at DESC LIMIT 1`
    )
    .get(req.user.id);
  res.json({ checkin: checkin || null });
});

router.post('/', requireAuth, (req, res) => {
  const { spotId } = req.body || {};
  if (!spotId) return res.status(400).json({ error: 'spotId is required' });

  const spot = db.prepare('SELECT * FROM spots WHERE id = ?').get(spotId);
  if (!spot) return res.status(404).json({ error: 'Spot not found' });

  const checkin = db.transaction(() => {
    // Auto check-out of any spot the user is currently checked into.
    db.prepare(
      `UPDATE checkins SET checked_out_at = datetime('now')
       WHERE user_id = ? AND checked_out_at IS NULL AND expires_at > datetime('now')`
    ).run(req.user.id);

    // Who else is already here, before we add ourselves.
    const others = db
      .prepare(
        `SELECT user_id FROM checkins
         WHERE spot_id = ? AND checked_out_at IS NULL AND expires_at > datetime('now') AND user_id != ?`
      )
      .all(spotId, req.user.id)
      .map((r) => r.user_id);

    const id = uuidv4();
    db.prepare(
      `INSERT INTO checkins (id, user_id, spot_id, expires_at)
       VALUES (?, ?, ?, datetime('now', ?))`
    ).run(id, req.user.id, spotId, `+${CHECKIN_DURATION_HOURS} hours`);

    const newMatchIds = createMatchesForCheckin({ userId: req.user.id, spotId, otherUserIds: others });

    return { id, newMatchIds };
  })();

  const record = db.prepare('SELECT * FROM checkins WHERE id = ?').get(checkin.id);
  const newMatches = checkin.newMatchIds.map((matchId) => {
    const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(matchId);
    const otherUserId = match.user_a_id === req.user.id ? match.user_b_id : match.user_a_id;
    const otherUser = db.prepare('SELECT * FROM users WHERE id = ?').get(otherUserId);
    return {
      id: match.id,
      spotId: match.spot_id,
      expiresAt: match.expires_at,
      otherUser: toPublicUser(otherUser),
    };
  });

  res.status(201).json({ checkin: record, newMatches });
});

router.post('/checkout', requireAuth, (req, res) => {
  db.prepare(
    `UPDATE checkins SET checked_out_at = datetime('now')
     WHERE user_id = ? AND checked_out_at IS NULL AND expires_at > datetime('now')`
  ).run(req.user.id);
  res.json({ ok: true });
});

export default router;
