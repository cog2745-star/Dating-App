import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { toPublicUser } from '../utils/publicUser.js';

const router = Router();

const activeCountForSpot = db.prepare(`
  SELECT COUNT(*) AS count
  FROM checkins
  WHERE spot_id = ? AND checked_out_at IS NULL AND expires_at > datetime('now')
`);

router.get('/', requireAuth, (req, res) => {
  const spots = db.prepare('SELECT * FROM spots ORDER BY name ASC').all();
  const withCounts = spots.map((spot) => ({
    id: spot.id,
    name: spot.name,
    address: spot.address,
    category: spot.category,
    lat: spot.lat,
    lng: spot.lng,
    activeCheckins: activeCountForSpot.get(spot.id).count,
  }));
  res.json({ spots: withCounts });
});

router.post('/', requireAuth, (req, res) => {
  const { name, address, category, lat, lng } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name is required' });

  const id = uuidv4();
  db.prepare(
    `INSERT INTO spots (id, name, address, category, lat, lng) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, name.trim(), address || '', category || 'other', lat ?? null, lng ?? null);

  const spot = db.prepare('SELECT * FROM spots WHERE id = ?').get(id);
  res.status(201).json({ spot });
});

router.get('/:id', requireAuth, (req, res) => {
  const spot = db.prepare('SELECT * FROM spots WHERE id = ?').get(req.params.id);
  if (!spot) return res.status(404).json({ error: 'Spot not found' });
  res.json({
    spot: {
      ...spot,
      activeCheckins: activeCountForSpot.get(spot.id).count,
    },
  });
});

// Everyone currently checked in at this spot, excluding the requester.
router.get('/:id/people', requireAuth, (req, res) => {
  const spot = db.prepare('SELECT * FROM spots WHERE id = ?').get(req.params.id);
  if (!spot) return res.status(404).json({ error: 'Spot not found' });

  const rows = db
    .prepare(
      `SELECT u.*, c.checked_in_at
       FROM checkins c
       JOIN users u ON u.id = c.user_id
       WHERE c.spot_id = ?
         AND c.checked_out_at IS NULL
         AND c.expires_at > datetime('now')
         AND u.id != ?
       ORDER BY c.checked_in_at DESC`
    )
    .all(req.params.id, req.user.id);

  res.json({
    people: rows.map((row) => ({
      ...toPublicUser(row),
      checkedInAt: row.checked_in_at,
    })),
  });
});

export default router;
