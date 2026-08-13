import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function SpotDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [spot, setSpot] = useState(null);
  const [people, setPeople] = useState([]);
  const [myCheckin, setMyCheckin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const [spotData, peopleData, checkinData] = await Promise.all([
        api.spot(id),
        api.peopleAtSpot(id),
        api.myCheckin(),
      ]);
      setSpot(spotData.spot);
      setPeople(peopleData.people);
      setMyCheckin(checkinData.checkin);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleCheckIn() {
    setError('');
    try {
      await api.checkIn(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="page">Loading...</div>;
  if (!spot) return <div className="page">Spot not found.</div>;

  const isHere = myCheckin?.spot_id === id;

  return (
    <div className="page">
      <button className="btn btn--ghost" onClick={() => navigate('/spots')}>
        &larr; Back to spots
      </button>
      <h1>{spot.name}</h1>
      <p className="muted">{spot.address}</p>
      {error && <div className="alert">{error}</div>}

      {!isHere && (
        <button className="btn btn--primary" onClick={handleCheckIn}>
          Check in here
        </button>
      )}
      {isHere && <p className="banner">You're checked in here right now.</p>}

      <h2>Who's here ({people.length})</h2>
      {people.length === 0 && <p className="muted">No one else is checked in here right now.</p>}
      <div className="people-grid">
        {people.map((person) => (
          <div key={person.id} className="person-card">
            <div className="person-card__avatar">{person.name.charAt(0).toUpperCase()}</div>
            <div>
              <h4>
                {person.name}
                {person.age ? `, ${person.age}` : ''}
              </h4>
              {person.bio && <p className="muted">{person.bio}</p>}
            </div>
          </div>
        ))}
      </div>
      {isHere && people.length > 0 && (
        <p className="muted">
          Checking in here matches you with everyone else checked in &mdash; check your <b>Matches</b> tab.
        </p>
      )}
    </div>
  );
}
