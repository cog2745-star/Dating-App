import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '', gender: '', bio: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ ...form, age: form.age ? Number(form.age) : null });
      navigate('/spots');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Join Nearby</h1>
        <p className="muted">Check into real places. Meet people who are actually there.</p>
        {error && <div className="alert">{error}</div>}
        <label>
          Name
          <input value={form.name} onChange={(e) => update('name', e.target.value)} required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            minLength={6}
            required
          />
        </label>
        <div className="field-row">
          <label>
            Age
            <input type="number" min="18" max="120" value={form.age} onChange={(e) => update('age', e.target.value)} />
          </label>
          <label>
            Gender
            <input value={form.gender} onChange={(e) => update('gender', e.target.value)} placeholder="optional" />
          </label>
        </div>
        <label>
          Short bio
          <textarea value={form.bio} onChange={(e) => update('bio', e.target.value)} rows={3} maxLength={280} />
        </label>
        <button className="btn btn--primary" type="submit" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Sign up'}
        </button>
        <p className="muted">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
