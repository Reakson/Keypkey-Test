import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api/client';

export default function AddPassword() {
  const { state } = useLocation();
  // if navigated with { id, website, username }, we're in edit/fix mode
  const editId = state?.id || null;

  const [website, setWebsite] = useState(state?.website || '');
  const [username, setUsername] = useState(state?.username || '');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  function generate() {
    const sets = [
      'abcdefghijklmnopqrstuvwxyz',
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      '0123456789',
      '!@#$%^&*()-_=+[]{};:,.?'
    ];
    const all = sets.join('');
    let out = sets.map(s => s[Math.floor(Math.random() * s.length)]).join('');
    for (let i = out.length; i < 16; i++) out += all[Math.floor(Math.random() * all.length)];
    setPassword(out.split('').sort(() => Math.random() - 0.5).join(''));
  }

  async function submit(e) {
    e.preventDefault(); setMsg('');
    try {
      if (editId) {
        await api(`/vault/${editId}`, { method: 'PUT', body: { website, username, password } });
        setMsg('Updated!');
      } else {
        await api('/vault', { method: 'POST', body: { website, username, password } });
        setWebsite(''); setUsername(''); setPassword('');
        setMsg('Saved!');
      }
    } catch (e) { setMsg(e.message); }
  }

  return (
    <div>
      <div className="page-title">
        {editId ? 'UPDATE CREDENTIAL' : 'ADD CREDENTIAL'}
        <small> • STORED ENCRYPTED – NEVER IN PLAIN TEXT</small>
      </div>
      <div className="form-box">
        {msg && <div className="alert">{msg}</div>}
        <form onSubmit={submit}>
          <div className="label">WEBSITE / SERVICE</div>
          <input className="input" value={website} onChange={e => setWebsite(e.target.value)} placeholder="e.g., github.com" required />
          <div className="label">USERNAME / EMAIL</div>
          <input className="input" value={username} onChange={e => setUsername(e.target.value)} placeholder="your username" required />
          <div className="label">PASSWORD</div>
          <div className="row">
            <input className="input" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter or generate" required />
            <button type="button" className="btn-small" onClick={generate}>GEN</button>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <button className="btn">🔒 {editId ? 'UPDATE & ENCRYPT' : 'ENCRYPT & SAVE'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
