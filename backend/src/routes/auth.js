import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db.js';
import { JWT_SECRET } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { toPublicUser } from '../utils/publicUser.js';

const router = Router();

function signToken(userId) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '30d' });
}

router.post('/register', (req, res) => {
  const { name, email, password, age, gender, bio } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with that email already exists' });
  }

  const id = uuidv4();
  const passwordHash = bcrypt.hashSync(password, 10);
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, age, gender, bio)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, name.trim(), normalizedEmail, passwordHash, age || null, gender || null, bio || '');

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const token = signToken(id);
  res.status(201).json({ token, user: toPublicUser(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user.id);
  res.json({ token, user: toPublicUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: toPublicUser(req.user) });
});

router.patch('/me', requireAuth, (req, res) => {
  const { name, age, gender, bio, photoUrl } = req.body || {};
  db.prepare(
    `UPDATE users SET
      name = COALESCE(?, name),
      age = COALESCE(?, age),
      gender = COALESCE(?, gender),
      bio = COALESCE(?, bio),
      photo_url = COALESCE(?, photo_url)
     WHERE id = ?`
  ).run(name ?? null, age ?? null, gender ?? null, bio ?? null, photoUrl ?? null, req.user.id);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: toPublicUser(user) });
});

export default router;
