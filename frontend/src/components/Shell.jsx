import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

function computeStrength(pwd){
  if(!pwd) return null;
  let s = 0;
  if (pwd.length >= 8) s++;
  if (pwd.length >= 12) s++;
  const sets = [
    /[a-z]/.test(pwd),
    /[A-Z]/.test(pwd),
    /\d/.test(pwd),
    /[^A-Za-z0-9]/.test(pwd)
  ].filter(Boolean).length;
  if (sets >= 2) s++;
  if (sets >= 3) s++;
  return ['WEAK','WEAK','MEDIUM','STRONG','STRONG'][s];
}

export default function Shell({ user, setUser, children, itemsForStats=[] }){
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  // compute stats (basic)
  const stats = useMemo(()=>{
    const total = itemsForStats.length;
    let strong=0, medium=0, weak=0;
    itemsForStats.forEach(it=>{
      if(!it.revealed){ return; }
      const lvl = computeStrength(it.revealed);
      if(lvl==='STRONG') strong++;
      else if(lvl==='MEDIUM') medium++;
      else weak++;
    });
    return { total, strong, medium, weak };
  }, [itemsForStats]);

  async function logout(){
    try{
      await api('/auth/logout', { method:'POST' });
      setUser?.(null);
      navigate('/login');
    }catch{}
  }

  return (
    <div className="shell">
      {/* top */}
      <div className="topbar">
        <div className="brand-title" style={{fontSize:18, margin:0}}>VAULTX</div>
        <div className="right">
          <span className="pill">• ENCRYPTED</span>
          {user?.email && <span className="pill">{user.email}</span>}
          <button className="btn-small" onClick={logout}>LOGOUT</button>
        </div>
      </div>

      {/* side */}
      <aside className="sidebar">
        <div className="side-title">NAVIGATION</div>
        <nav className="nav-col">
          <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/vault">My Vault</NavLink>
          <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/add">Add Password</NavLink>
          <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/generator">Generator</NavLink>
          <NavLink className={({isActive})=>`navlink ${isActive?'active':''}`} to="/dashboard">Security Dashboard</NavLink>
        </nav>
      </aside>

      {/* main */}
      <main className="main">
        {children}
      </main>

      {/* stats */}
      <aside className="stats">
        <div className="stat-box">
          <div className="stat-title">TOTAL</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-box">
          <div className="stat-title">STRONG</div>
          <div className="stat-value">{stats.strong}</div>
        </div>
        <div className="stat-box">
          <div className="stat-title">MEDIUM</div>
          <div className="stat-value">{stats.medium}</div>
        </div>
        <div className="stat-box">
          <div className="stat-title">WEAK</div>
          <div className="stat-value">{stats.weak}</div>
        </div>
      </aside>
    </div>
  );
}