import React, { useState } from 'react';
import { api } from '../api/client';
import { useNavigate, Link } from 'react-router-dom';

export default function Register({ setUser }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (pwd !== confirm) { setErr('Passwords do not match'); return; }
    try {
      const user = await api('/auth/register', { method:'POST', body:{ username, email, password: pwd } });
      setUser(user);
      navigate('/vault');
    } catch (e) { setErr(e.message); }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="brand-title">VAULTX</div>
        <div className="brand-sub">CREATE YOUR VAULT</div>

        <form className="form" onSubmit={submit}>
          {err && <div className="alert">{err}</div>}

          <div className="label">EMAIL ADDRESS</div>
          <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />

          <div className="label">USERNAME</div>
          <input className="input" value={username} onChange={e=>setUsername(e.target.value)} required maxLength={64} />

          <div className="label">MASTER PASSWORD</div>
          <input className="input" type="password" value={pwd} onChange={e=>setPwd(e.target.value)} required />

          <div className="label">CONFIRM PASSWORD</div>
          <input className="input" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} required />

          <div style={{marginTop:'1rem'}}>
            <button className="btn">→ CREATE ACCOUNT</button>
          </div>
        </form>

        <div style={{marginTop:'1.2rem', textAlign:'center'}}>
          <small>Already have an account? </small>
          <Link to="/login" style={{fontWeight:700}}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}