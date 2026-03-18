import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

function computeStrength(pwd) {
  if (!pwd) return null;
  let s = 0;
  if (pwd.length >= 8) s++;
  if (pwd.length >= 12) s++;
  const sets = [/[a-z]/.test(pwd), /[A-Z]/.test(pwd), /\d/.test(pwd), /[^A-Za-z0-9]/.test(pwd)].filter(Boolean).length;
  if (sets >= 2) s++;
  if (sets >= 3) s++;
  return ['WEAK', 'WEAK', 'MEDIUM', 'STRONG', 'STRONG'][s];
}

function firstLetter(s) { return (s?.trim()?.[0] || '?').toUpperCase(); }

export default function Dashboard({ setItemsForStats }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const vault = await api('/vault');
        // reveal all passwords in parallel
        const revealed = await Promise.all(
          vault.map(async (it) => {
            try {
              const { password } = await api(`/vault/${it.id}/reveal`);
              return { ...it, revealed: password };
            } catch {
              return it;
            }
          })
        );
        setItems(revealed);
        setItemsForStats?.(revealed);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const { total, strong, medium, weak, reused, risky } = useMemo(() => {
    let strong = 0, medium = 0, weak = 0;
    const revealed = items.filter(it => it.revealed);

    revealed.forEach(it => {
      const lvl = computeStrength(it.revealed);
      if (lvl === 'STRONG') strong++;
      else if (lvl === 'MEDIUM') medium++;
      else weak++;
    });

    const pwdCount = {};
    revealed.forEach(it => {
      pwdCount[it.revealed] = (pwdCount[it.revealed] || 0) + 1;
    });
    const reusedPwds = new Set(Object.keys(pwdCount).filter(p => pwdCount[p] > 1));
    const reused = revealed.filter(it => reusedPwds.has(it.revealed));

    const riskyIds = new Set([
      ...revealed.filter(it => computeStrength(it.revealed) === 'WEAK').map(it => it.id),
      ...reused.map(it => it.id),
    ]);
    const risky = items.filter(it => riskyIds.has(it.id));

    return { total: items.length, strong, medium, weak, reused, risky };
  }, [items]);

  const score = total === 0 ? null : Math.round((strong / total) * 100);

  if (loading) {
    return (
      <div>
        <div className="page-title">SECURITY DASHBOARD</div>
        <div className="card" style={{ color: 'var(--muted)', fontSize: 13 }}>Analyzing vault...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-title">SECURITY DASHBOARD</div>

      {/* summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '.6rem', marginBottom: '1.2rem' }}>
        {[
          { label: 'TOTAL', value: total },
          { label: 'STRONG', value: strong },
          { label: 'MEDIUM', value: medium },
          { label: 'WEAK', value: weak },
        ].map(({ label, value }) => (
          <div className="stat-box" key={label}>
            <div className="stat-title">{label}</div>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </div>

      {/* security score */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="stat-title" style={{ marginBottom: '.4rem' }}>SECURITY SCORE</div>
        {score === null ? (
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>No entries in vault.</div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ fontSize: 32, fontWeight: 700 }}>{score}%</div>
              <div style={{ flex: 1, height: 10, background: 'var(--soft)', border: '1.5px solid var(--line)' }}>
                <div style={{ width: `${score}%`, height: '100%', background: score >= 70 ? '#16a34a' : score >= 40 ? '#d97706' : '#b91c1c' }} />
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                {score >= 70 ? 'GOOD' : score >= 40 ? 'FAIR' : 'POOR'}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: '.4rem' }}>
              Based on {strong + medium + weak} password{strong + medium + weak !== 1 ? 's' : ''} out of {total}.
            </div>
          </>
        )}
      </div>

      {/* reused passwords */}
      <div style={{ marginBottom: '1rem' }}>
        <div className="page-title" style={{ fontSize: 13, marginBottom: '.5rem' }}>
          REUSED PASSWORDS <span style={{ color: 'var(--muted)', fontWeight: 400 }}>({reused.length})</span>
        </div>
        {reused.length === 0 ? (
          <div className="card" style={{ color: 'var(--muted)', fontSize: 13 }}>No reused passwords detected.</div>
        ) : (
          <div className="list">
            {reused.map(it => (
              <div className="item" key={it.id}>
                <div className="avatar">{firstLetter(it.website)}</div>
                <div className="item-meta">
                  <div className="item-title">{it.website}</div>
                  <div className="item-sub">🔑 {it.username}</div>
                </div>
                <span className="badge" style={{ borderColor: '#d97706', color: '#d97706' }}>REUSED</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* risky entries */}
      <div>
        <div className="page-title" style={{ fontSize: 13, marginBottom: '.5rem' }}>
          RISKY ENTRIES <span style={{ color: 'var(--muted)', fontWeight: 400 }}>({risky.length})</span>
        </div>
        {risky.length === 0 ? (
          <div className="card" style={{ color: 'var(--muted)', fontSize: 13 }}>No risky entries found.</div>
        ) : (
          <div className="list">
            {risky.map(it => {
              const lvl = computeStrength(it.revealed);
              return (
                <div className="item" key={it.id}>
                  <div className="avatar">{firstLetter(it.website)}</div>
                  <div className="item-meta">
                    <div className="item-title">{it.website}</div>
                    <div className="item-sub">🔑 {it.username}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '.4rem' }}>
                    {lvl === 'WEAK' && <span className="badge" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>WEAK</span>}
                    <button className="btn-small" onClick={() => navigate('/add', { state: { id: it.id, website: it.website, username: it.username } })}>FIX</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
