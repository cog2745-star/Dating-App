import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import CountdownTimer from '../components/CountdownTimer.jsx';

export default function Matches() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .matches()
      .then((data) => setMatches(data.matches))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const active = matches.filter((m) => !m.isExpired);
  const expired = matches.filter((m) => m.isExpired);

  if (loading) return <div className="page">Loading matches...</div>;

  return (
    <div className="page">
      <h1>Your matches</h1>
      <p className="muted">You have 48 hours from the moment you match to trade numbers or Instagrams before it disappears.</p>
      {error && <div className="alert">{error}</div>}

      {active.length === 0 && <p className="muted">No active matches yet. Go check into a spot!</p>}

      <div className="match-list">
        {active.map((match) => (
          <button key={match.id} className="match-card" onClick={() => navigate(`/matches/${match.id}`)}>
            <div className="person-card__avatar">{match.otherUser.name.charAt(0).toUpperCase()}</div>
            <div className="match-card__body">
              <h4>{match.otherUser.name}</h4>
              <p className="muted">Matched at {match.spot?.name}</p>
              {match.lastMessage && <p className="match-card__preview">{match.lastMessage.body}</p>}
            </div>
            <CountdownTimer expiresAt={match.expiresAt} />
          </button>
        ))}
      </div>

      {expired.length > 0 && (
        <>
          <h2 className="muted-heading">Expired</h2>
          <div className="match-list match-list--faded">
            {expired.map((match) => (
              <div key={match.id} className="match-card match-card--expired">
                <div className="person-card__avatar">{match.otherUser.name.charAt(0).toUpperCase()}</div>
                <div className="match-card__body">
                  <h4>{match.otherUser.name}</h4>
                  <p className="muted">Matched at {match.spot?.name}</p>
                </div>
                <span className="countdown countdown--expired">Expired</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
