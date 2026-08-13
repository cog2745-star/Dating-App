import { useEffect, useState } from 'react';

function parseServerDate(value) {
  // SQLite datetime('now') strings are UTC without a trailing 'Z'; add it so
  // the browser doesn't interpret them as local time.
  return new Date(value.includes('Z') ? value : `${value.replace(' ', 'T')}Z`);
}

function formatRemaining(ms) {
  if (ms <= 0) return 'Expired';
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours >= 1) return `${hours}h ${minutes}m left`;
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s left`;
}

export default function CountdownTimer({ expiresAt, onExpire }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const remainingMs = parseServerDate(expiresAt).getTime() - now;

  useEffect(() => {
    if (remainingMs <= 0 && onExpire) onExpire();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingMs <= 0]);

  const urgent = remainingMs > 0 && remainingMs < 1000 * 60 * 60 * 6; // under 6h left

  return (
    <span className={`countdown ${remainingMs <= 0 ? 'countdown--expired' : urgent ? 'countdown--urgent' : ''}`}>
      {formatRemaining(remainingMs)}
    </span>
  );
}
