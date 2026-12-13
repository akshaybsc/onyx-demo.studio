import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Flame, Scale, Thermometer } from 'lucide-react';

export default function BrewGuidePage() {
  const [guides, setGuides] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('pour-over-v60');
  const [waterGrams, setWaterGrams] = useState(200);
  const [ratioDenominator, setRatioDenominator] = useState(16);
  const [tempC, setTempC] = useState(93);

  useEffect(() => {
    fetch('/api/brew-guides')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setGuides(data);
        }
      });
  }, []);

  const active = guides.find((g) => g.slug === selectedSlug) || guides[0];
  const calculatedDose = (waterGrams / ratioDenominator).toFixed(1);

  return (
    <main className="page-shell">
      <div className="section-counter" style={{ marginBottom: 10 }}>06 · BREW GUIDE</div>
      <h1 className="display-heading" style={{ maxWidth: 760 }}>
        MAKE TIME TASTE BETTER. PRECISION RECIPES.
      </h1>

      {/* Signature Spec Strip matching Section 06 Floating Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 16,
          marginTop: 28,
        }}
      >
        <div className="editorial-card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 20 }}>
          <span className="spec-thumb"><Scale size={20} /></span>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700 }}>1:{ratioDenominator}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>Signature Brew Ratio</div>
          </div>
        </div>
        <div className="editorial-card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 20 }}>
          <span className="spec-thumb"><Thermometer size={20} /></span>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700 }}>{tempC}°C</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>Water Temperature</div>
          </div>
        </div>
        <div className="editorial-card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 20 }}>
          <span className="spec-thumb"><Flame size={20} /></span>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700 }}>{waterGrams}g</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>Water / {calculatedDose}g Coffee</div>
          </div>
        </div>
      </div>

      {/* Interactive Calculator */}
      <section className="editorial-card" style={{ marginTop: 28, background: '#EDE9E1' }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 400, margin: '0 0 18px' }}>
          Dial-In Ratio Calculator
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 22 }}>
          <label style={{ display: 'block' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Target Water Yield: {waterGrams}g</span>
            <input
              type="range"
              min="150"
              max="500"
              step="10"
              value={waterGrams}
              onChange={(e) => setWaterGrams(Number(e.target.value))}
              style={{ width: '100%', marginTop: 8, accentColor: '#2B1E17' }}
            />
          </label>
          <label style={{ display: 'block' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Ratio (1:{ratioDenominator})</span>
            <input
              type="range"
              min="14"
              max="18"
              step="1"
              value={ratioDenominator}
              onChange={(e) => setRatioDenominator(Number(e.target.value))}
              style={{ width: '100%', marginTop: 8, accentColor: '#2B1E17' }}
            />
          </label>
          <label style={{ display: 'block' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Kettle Temperature: {tempC}°C</span>
            <input
              type="range"
              min="88"
              max="96"
              step="1"
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              style={{ width: '100%', marginTop: 8, accentColor: '#2B1E17' }}
            />
          </label>
        </div>
      </section>

      {/* Guide Selector & Timed Steps */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 32 }}>
        {guides.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setSelectedSlug(g.slug)}
            className={`pill-btn pill-btn-sm ${active?.slug === g.slug ? '' : 'pill-btn-outline'}`}
          >
            {g.method}
          </button>
        ))}
      </div>

      {active && (
        <section className="editorial-card" style={{ marginTop: 20, padding: 'clamp(24px, 4vw, 40px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--caramel)' }}>
                {active.method.toUpperCase()} · {active.grind_size}
              </div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 400, margin: '6px 0' }}>
                {active.title}
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}>
              <Clock size={16} /> Total Time: {active.total_time}
            </div>
          </div>

          <p style={{ color: 'var(--ink-secondary)', maxWidth: 680, lineHeight: 1.65 }}>{active.summary}</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 24 }}>
            {active.steps.map((step, i) => (
              <div key={i} style={{ background: '#F5F3EF', borderRadius: 16, padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--caramel)' }}>
                  <span>{step.time}</span>
                  <span>{step.water}</span>
                </div>
                <p style={{ margin: '10px 0 0', fontSize: '0.92rem', lineHeight: 1.55 }}>{step.action}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 26 }}>
            <Link to="/roasts" className="pill-btn">
              Pair With This Week’s Roasts
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
