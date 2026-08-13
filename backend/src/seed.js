import { v4 as uuidv4 } from 'uuid';
import { db } from './db.js';

const spots = [
  { name: 'The Rooftop Bar', address: '123 Main St', category: 'bar', lat: 40.7128, lng: -74.006 },
  { name: 'Sunrise Coffee House', address: '45 Elm St', category: 'cafe', lat: 40.7138, lng: -74.008 },
  { name: 'Riverside Park', address: 'River Rd', category: 'park', lat: 40.715, lng: -74.01 },
  { name: 'Neon Nights Club', address: '9 Downtown Ave', category: 'club', lat: 40.711, lng: -74.002 },
  { name: 'The Local Pub', address: '77 Broad St', category: 'bar', lat: 40.709, lng: -74.004 },
];

const existing = db.prepare('SELECT COUNT(*) AS count FROM spots').get().count;
if (existing > 0) {
  console.log(`Spots table already has ${existing} rows, skipping seed.`);
} else {
  const insert = db.prepare(
    `INSERT INTO spots (id, name, address, category, lat, lng) VALUES (?, ?, ?, ?, ?, ?)`
  );
  const insertMany = db.transaction((rows) => {
    for (const spot of rows) {
      insert.run(uuidv4(), spot.name, spot.address, spot.category, spot.lat, spot.lng);
    }
  });
  insertMany(spots);
  console.log(`Seeded ${spots.length} spots.`);
}
