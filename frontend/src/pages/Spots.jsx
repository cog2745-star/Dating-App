import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const CATEGORY_EMOJI = {
  bar: '🍸',
  cafe: '☕',
  park: '🌳',
  club: '🎶',
  other: '📍',
};

export default function Spots() {
  const navigate = useNavigate();
  const [spots, setSpots] = useState([]);
  const [myCheckin, setMyCheckin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkingInId, setCheckingInId] = useState(null);
  const [justMatched, setJustMatched] = useState([]);

  async function load() {
    setLoading(true);
    try {
      const [spotsData, checkinData] = await Promise.all([api.spots(), api.myCheckin()]);
      setSpots(spotsData.spots);
      setMyCheckin(checkinData.checkin);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCheckIn(spotId) {
    setError('');
    setCheckingInId(spotId);
    try {
      const data = await api.checkIn(spotId);
      setJustMatched(data.newMatches || []);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingInId(null);
    }
  }

  async function handleCheckOut() {
    setError('');
    try {
      await api.checkOut();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="page">Loading spots...</div>;

  return (
    <div className="page">
      <h1>Spots nearby</h1>
      <p className="muted">Check in where you are. Anyone else checked in here can see you're around.</p>
      {error && <div className="alert">{error}</div>}

      {justMatched.length > 0 && (
        <div className="banner banner--success">
          {justMatched.length === 1
            ? `You matched with ${justMatched[0].otherUser.name}! You have 48 hours to trade contacts before it disappears.`
            : `You matched with ${justMatched.length} people here! You each have 48 hours to trade contacts.`}
          <button className="btn btn--ghost" onClick={() => navigate('/matches')}>
            View matches
          </button>
        </div>
      )}

      {myCheckin && (
        <div className="banner">
          You're currently checked in. <button className="btn btn--ghost" onClick={handleCheckOut}>Check out</button>
        </div>
      )}

      <div className="spot-grid">
        {spots.map((spot) => (
          <div key={spot.id} className="spot-card">
            <div className="spot-card__header">
              <span className="spot-card__emoji">{CATEGORY_EMOJI[spot.category] || '📍'}</span>
              <div>
                <h3>{spot.name}</h3>
                <p className="muted">{spot.address}</p>
              </div>
            </div>
            <p className="spot-card__count">
              {spot.activeCheckins} {spot.activeCheckins === 1 ? 'person' : 'people'} checked in
            </p>
            <div className="spot-card__actions">
              <button className="btn" onClick={() => navigate(`/spots/${spot.id}`)}>
                See who's here
              </button>
              <button
                className="btn btn--primary"
                disabled={checkingInId === spot.id || myCheckin?.spot_id === spot.id}
                onClick={() => handleCheckIn(spot.id)}
              >
                {myCheckin?.spot_id === spot.id
                  ? "You're here"
                  : checkingInId === spot.id
                  ? 'Checking in...'
                  : 'Check in'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
