import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { toPublicUser } from '../utils/publicUser.js';

const router = Router();

function loadMatchForUser(matchId, userId) {
  const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(matchId);
  if (!match) return null;
  if (match.user_a_id !== userId && match.user_b_id !== userId) return null;
  return match;
}

function serializeMatch(match, viewerId) {
  const otherUserId = match.user_a_id === viewerId ? match.user_b_id : match.user_a_id;
  const otherUser = db.prepare('SELECT * FROM users WHERE id = ?').get(otherUserId);
  const spot = db.prepare('SELECT * FROM spots WHERE id = ?').get(match.spot_id);
  const isExpired = new Date(match.expires_at + 'Z') <= new Date();
  const lastMessage = db
    .prepare('SELECT * FROM messages WHERE match_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(match.id);

  return {
    id: match.id,
    createdAt: match.created_at,
    expiresAt: match.expires_at,
    isExpired,
    spot: spot ? { id: spot.id, name: spot.name } : null,
    otherUser: toPublicUser(otherUser),
    lastMessage: lastMessage ? { body: lastMessage.body, senderId: lastMessage.sender_id, createdAt: lastMessage.created_at } : null,
  };
}

// Active (non-expired) matches, most recently created first.
router.get('/', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM matches WHERE user_a_id = ? OR user_b_id = ? ORDER BY created_at DESC`
    )
    .all(req.user.id, req.user.id);

  const matches = rows.map((m) => serializeMatch(m, req.user.id));
  res.json({ matches });
});

router.get('/:id', requireAuth, (req, res) => {
  const match = loadMatchForUser(req.params.id, req.user.id);
  if (!match) return res.status(404).json({ error: 'Match not found' });
  res.json({ match: serializeMatch(match, req.user.id) });
});

router.get('/:id/messages', requireAuth, (req, res) => {
  const match = loadMatchForUser(req.params.id, req.user.id);
  if (!match) return res.status(404).json({ error: 'Match not found' });

  const messages = db
    .prepare('SELECT * FROM messages WHERE match_id = ? ORDER BY created_at ASC')
    .all(match.id);

  res.json({
    messages: messages.map((m) => ({
      id: m.id,
      senderId: m.sender_id,
      body: m.body,
      createdAt: m.created_at,
    })),
  });
});

router.post('/:id/messages', requireAuth, (req, res) => {
  const match = loadMatchForUser(req.params.id, req.user.id);
  if (!match) return res.status(404).json({ error: 'Match not found' });

  const isExpired = new Date(match.expires_at + 'Z') <= new Date();
  if (isExpired) {
    return res.status(410).json({ error: 'This match has expired. Time was up to trade contact info.' });
  }

  const { body } = req.body || {};
  if (!body || !body.trim()) {
    return res.status(400).json({ error: 'Message body is required' });
  }

  const id = crypto.randomUUID();
  db.prepare('INSERT INTO messages (id, match_id, sender_id, body) VALUES (?, ?, ?, ?)').run(
    id,
    match.id,
    req.user.id,
    body.trim().slice(0, 2000)
  );

  const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(id);
  res.status(201).json({
    message: {
      id: message.id,
      senderId: message.sender_id,
      body: message.body,
      createdAt: message.created_at,
    },
  });
});

export default router;
