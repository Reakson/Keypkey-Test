import React from 'react';

export default function StrengthMeter({ value = '' }) {
  const score = computeScore(value);
  const labels = ['Very weak', 'Weak', 'Medium', 'Strong', 'Very strong'];
  const colors = ['#ef4444','#f59e0b','#10b981','#22c55e','#16a34a'];
  const width = ((score+1) / 5) * 100;
  return (
    <div className="meter">
      <div className="bar" style={{ width: `${width}%`, background: colors[score] }} />
      <small>{labels[score]}</small>
    </div>
  );
}

function computeScore(pwd) {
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
  return Math.min(4, s);
}