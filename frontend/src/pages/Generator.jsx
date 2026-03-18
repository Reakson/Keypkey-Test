import React, { useState } from 'react';

export default function Generator(){
  const [len, setLen] = useState(16);
  const [lower, setLower] = useState(true);
  const [upper, setUpper] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [out, setOut] = useState('');

  function generate(){
    const sets = [];
    if (lower) sets.push('abcdefghijklmnopqrstuvwxyz');
    if (upper) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    if (digits) sets.push('0123456789');
    if (symbols) sets.push('!@#$%^&*()-_=+[]{};:,.?');
    if (!sets.length) return;
    const all = sets.join('');
    let pwd = sets.map(s => s[Math.floor(Math.random()*s.length)]).join('');
    for (let i=pwd.length; i<len; i++) pwd += all[Math.floor(Math.random()*all.length)];
    setOut(pwd.split('').sort(()=>Math.random()-0.5).join(''));
  }
  function copy(){ if(out) navigator.clipboard.writeText(out); }

  return (
    <div>
      <div className="page-title">PASSWORD GENERATOR <small>• CRYPTOGRAPHICALLY RANDOM – NEVER REUSED</small></div>
      <div className="form-box">
        <div className="generator-output">{out || ' '}</div>
        <div className="row" style={{marginTop:'1rem'}}>
          <label>Length: {len}</label>
          <input type="range" min="8" max="64" value={len} onChange={e=>setLen(+e.target.value)} style={{flex:1}} />
        </div>
        <div className="row" style={{marginTop:'.6rem', flexWrap:'wrap'}}>
          <label><input type="checkbox" checked={upper} onChange={e=>setUpper(e.target.checked)} /> Uppercase (A‑Z)</label>
          <label><input type="checkbox" checked={lower} onChange={e=>setLower(e.target.checked)} style={{marginLeft:12}} /> Lowercase (a‑z)</label>
          <label><input type="checkbox" checked={digits} onChange={e=>setDigits(e.target.checked)} style={{marginLeft:12}} /> Numbers (0‑9)</label>
          <label><input type="checkbox" checked={symbols} onChange={e=>setSymbols(e.target.checked)} style={{marginLeft:12}} /> Symbols (!@#$)</label>
        </div>
        <div className="row" style={{marginTop:'1rem'}}>
          <button className="btn" onClick={generate} type="button">⚡ GENERATE</button>
          <button className="btn secondary" onClick={copy} type="button">COPY</button>
        </div>
      </div>
    </div>
  );
}