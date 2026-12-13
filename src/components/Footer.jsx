import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: '' });
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: 'error', message: data.error || 'Subscription failed.' });
        return;
      }
      setStatus({ type: 'success', message: data.message });
      setEmail('');
    } catch {
      setStatus({ type: 'error', message: 'Unable to reach server. Please try again.' });
    }
  };

  return (
    <footer
      style={{
        background: '#1A1614',
        color: '#F5F3EF',
        padding: '64px clamp(20px, 5vw, 72px) 40px',
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '40px',
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', lineHeight: 1 }}>
            Onyx.
          </div>
          <p style={{ color: 'rgba(245,243,239,0.68)', fontSize: '0.88rem', lineHeight: 1.6, marginTop: 14, maxWidth: 280 }}>
            Small-batch specialty coffee roasted weekly with precision telemetry, direct producer partnerships, and intentional craft.
          </p>
        </div>

        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.1em', color: 'var(--brass)', marginBottom: 14 }}>
            EXPLORE
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem', color: 'rgba(245,243,239,0.82)' }}>
            <Link to="/origin">Origin</Link>
            <Link to="/process">Process</Link>
            <Link to="/roasts">Roasts</Link>
            <Link to="/journal">Journal</Link>
            <Link to="/brew-guide">Brew Guide</Link>
            <Link to="/checkout">Checkout</Link>
          </div>
        </div>

        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.1em', color: 'var(--brass)', marginBottom: 14 }}>
            WEEKLY ROAST DROPS
          </div>
          <p style={{ fontSize: '0.85rem', color: 'rgba(245,243,239,0.7)', marginTop: 0 }}>
            Receive Tuesday release notes, brew ratios, and micro-lot allocations.
          </p>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              aria-label="Email address for weekly roast drops"
              style={{
                flex: '1 1 180px',
                padding: '10px 14px',
                borderRadius: 999,
                border: '1px solid rgba(245,243,239,0.22)',
                background: 'rgba(255,255,255,0.06)',
                color: '#F5F3EF',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={status.type === 'loading'}
              style={{
                borderRadius: 999,
                border: 'none',
                padding: '10px 18px',
                background: '#F5F3EF',
                color: '#1A1614',
                fontWeight: 600,
                fontSize: '0.82rem',
              }}
            >
              {status.type === 'loading' ? 'Joining...' : 'Join'}
            </button>
          </form>
          {status.message && (
            <div
              style={{
                marginTop: 10,
                fontSize: '0.8rem',
                color: status.type === 'error' ? '#F5A39B' : '#B7D7B2',
              }}
            >
              {status.message}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          maxWidth: 1320,
          margin: '42px auto 0',
          paddingTop: 22,
          borderTop: '1px solid rgba(245,243,239,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          fontSize: '0.78rem',
          color: 'rgba(245,243,239,0.52)',
        }}
      >
        <span>© {new Date().getFullYear()} Onyx. Specialty Coffee Roasters.</span>
        <span>Roasted fresh weekly · Direct Origin · 93°C Precision</span>
      </div>
    </footer>
  );
}
