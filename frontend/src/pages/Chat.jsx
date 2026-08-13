import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import CountdownTimer from '../components/CountdownTimer.jsx';

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  async function loadAll() {
    try {
      const [matchData, messagesData] = await Promise.all([api.match(id), api.messages(id)]);
      setMatch(matchData.match);
      setMessages(messagesData.messages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    const interval = setInterval(() => {
      api.messages(id).then((data) => setMessages(data.messages)).catch(() => {});
    }, 4000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSend(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setSending(true);
    setError('');
    try {
      const data = await api.sendMessage(id, draft);
      setMessages((prev) => [...prev, data.message]);
      setDraft('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (loading) return <div className="page">Loading conversation...</div>;
  if (!match) return <div className="page">Match not found.</div>;

  return (
    <div className="page chat-page">
      <button className="btn btn--ghost" onClick={() => navigate('/matches')}>
        &larr; Back to matches
      </button>
      <div className="chat-header">
        <div>
          <h1>{match.otherUser.name}</h1>
          <p className="muted">Matched at {match.spot?.name}</p>
        </div>
        <CountdownTimer expiresAt={match.expiresAt} onExpire={loadAll} />
      </div>

      {error && <div className="alert">{error}</div>}
      {match.isExpired && (
        <div className="banner banner--warning">
          This match has expired. If you didn't trade contact info in time, it's gone for good.
        </div>
      )}

      <div className="chat-messages">
        {messages.length === 0 && <p className="muted">Say hi &mdash; the clock's ticking!</p>}
        {messages.map((m) => (
          <div key={m.id} className={`chat-bubble ${m.senderId === user.id ? 'chat-bubble--mine' : ''}`}>
            {m.body}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {!match.isExpired && (
        <form className="chat-input" onSubmit={handleSend}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
            maxLength={2000}
          />
          <button className="btn btn--primary" type="submit" disabled={sending || !draft.trim()}>
            Send
          </button>
        </form>
      )}
    </div>
  );
}
