import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, age: user.age || '', gender: user.gender || '', bio: user.bio || '' });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setSaved(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = await api.updateMe({ ...form, age: form.age ? Number(form.age) : null });
      setUser(data.user);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <h1>Your profile</h1>
      <p className="muted">This is what people see when they're checked in at the same spot as you.</p>
      {error && <div className="alert">{error}</div>}
      {saved && <div className="banner banner--success">Profile updated.</div>}

      <form className="auth-card" onSubmit={handleSave}>
        <label>
          Name
          <input value={form.name} onChange={(e) => update('name', e.target.value)} required />
        </label>
        <div className="field-row">
          <label>
            Age
            <input type="number" min="18" max="120" value={form.age} onChange={(e) => update('age', e.target.value)} />
          </label>
          <label>
            Gender
            <input value={form.gender} onChange={(e) => update('gender', e.target.value)} />
          </label>
        </div>
        <label>
          Bio
          <textarea value={form.bio} onChange={(e) => update('bio', e.target.value)} rows={4} maxLength={280} />
        </label>
        <button className="btn btn--primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
