import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

function firstLetter(s){ return (s?.trim()?.[0] || '?').toUpperCase(); }
function badgeOf(pwd){
  if(!pwd) return null;
  let s=0;
  if (pwd.length >= 8) s++;
  if (pwd.length >= 12) s++;
  const sets = [/[a-z]/.test(pwd), /[A-Z]/.test(pwd), /\d/.test(pwd), /[^A-Za-z0-9]/.test(pwd)].filter(Boolean).length;
  if (sets >= 2) s++;
  if (sets >= 3) s++;
  return ['WEAK','WEAK','MEDIUM','STRONG','STRONG'][s];
}

export default function Vault({ setItemsForStats }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');

  async function load(){
    const data = await api('/vault');
    setItems(data);
    setItemsForStats?.(data); // initial (no reveal yet)
  }
  useEffect(()=>{ load(); }, []);

  const filtered = useMemo(()=>{
    const q = query.trim().toLowerCase();
    if(!q) return items;
    return items.filter(it =>
      it.website?.toLowerCase().includes(q) ||
      it.username?.toLowerCase().includes(q)
    );
  },[items, query]);

  async function reveal(id, idx){
    try{
      const data = await api(`/vault/${id}/reveal`);
      const copy = [...items];
      copy[idx].revealed = data.password;
      setItems(copy);
      setItemsForStats?.(copy);
    }catch{ alert('Failed to reveal'); }
  }

  async function del(id){
    if(!confirm('Delete this entry?')) return;
    await api(`/vault/${id}`, { method:'DELETE' });
    const copy = items.filter(x=>x.id!==id);
    setItems(copy);
    setItemsForStats?.(copy);
  }

  return (
    <div>
      <div className="page-title">MY VAULT <small>• ALL CREDENTIALS ENCRYPTED WITH AES‑256</small></div>
      <div className="search">
        <input placeholder="Search vault…" value={query} onChange={e=>setQuery(e.target.value)} />
        {/* Add button is in sidebar; you can also add a quick one here if you want */}
      </div>

      {filtered.length===0 ? (
        <div className="card">No entries yet.</div>
      ) : (
        <div className="list">
          {filtered.map((it, i)=>(
            <div className="item" key={it.id}>
              <div className="avatar">{firstLetter(it.website)}</div>
              <div className="item-meta">
                <div className="item-title">
                  {it.website}
                  {it.revealed && <span className="badge">{badgeOf(it.revealed)}</span>}
                </div>
                <div className="item-sub">🔑 {it.username} &nbsp;&nbsp; • &nbsp;&nbsp; {it.revealed ? <code>{it.revealed}</code> : '••••••••'}</div>
              </div>
              <div className="actions">
                {!it.revealed && <button className="btn-small" onClick={()=>reveal(it.id, i)}>REVEAL</button>}
                <button className="btn-small danger" onClick={()=>del(it.id)}>DELETE</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}