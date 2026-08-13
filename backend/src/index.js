import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { PORT } from './config.js';
import './db.js';

import authRoutes from './routes/auth.js';
import spotsRoutes from './routes/spots.js';
import checkinsRoutes from './routes/checkins.js';
import matchesRoutes from './routes/matches.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/spots', spotsRoutes);
app.use('/api/checkins', checkinsRoutes);
app.use('/api/matches', matchesRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Check-in dating app API listening on port ${PORT}`);
});
