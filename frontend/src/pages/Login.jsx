import React, { useState } from 'react';
import { api } from '../api/client';
import { useNavigate, Link } from 'react-router-dom';

export default function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr('');
    try {
      const user = await api('/auth/login', { method: 'POST', body: { email, password } });
      setUser(user);
      navigate('/vault');
    } catch (e) { setErr(e.message); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="brand-title">VAULTX</div>
        <div className="brand-sub">SECURE PASSWORD MANAGER</div>

        <form className="form" onSubmit={submit}>
          {err && <div className="alert">{err}</div>}
          <div className="label">EMAIL ADDRESS</div>
          <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />

          <div className="label">MASTER PASSWORD</div>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />

          <div style={{marginTop:'1rem'}}>
            <button className="btn">→ UNLOCK VAULT</button>
          </div>
        </form>

        <div style={{marginTop:'1.2rem', textAlign:'center'}}>
          <small>No account? </small>
          <Link to="/register" style={{fontWeight:700}}>Create one</Link>
        </div>
      </div>
    </div>
  );
}
