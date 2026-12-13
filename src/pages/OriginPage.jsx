import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, Mountain, Calendar } from 'lucide-react';

export default function OriginPage() {
  const [origins, setOrigins] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/origins')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setOrigins(data);
          setSelectedSlug(data[0].slug);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const active = origins.find((o) => o.slug === selectedSlug) || origins[0];

  return (
    <main className="page-shell">
      <div className="section-counter" style={{ marginBottom: 10 }}>01 · ORIGIN</div>
      <h1 className="display-heading" style={{ maxWidth: 760 }}>
        HIGH-ALTITUDE TERROIR. DIRECT PRODUCER LOTS.
      </h1>
      <p style={{ maxWidth: 620, color: 'var(--ink-secondary)', lineHeight: 1.65, marginTop: 16 }}>
        Every Onyx release begins at the washing station. We partner directly with smallholder cooperatives and single-estate families across East Africa and Latin America, contracting lots above 1,550 meters.
      </p>

      {loading ? (
        <p style={{ marginTop: 40, color: 'var(--ink-secondary)' }}>Loading origin lots...</p>
      ) : (
        <div className="split-layout-3" style={{ marginTop: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {origins.map((origin) => {
              const isSelected = active?.slug === origin.slug;
              return (
                <button
                  key={origin.id}
                  type="button"
                  onClick={() => setSelectedSlug(origin.slug)}
                  className="editorial-card"
                  style={{
                    textAlign: 'left',
                    padding: '20px 22px',
                    borderColor: isSelected ? 'var(--ink-primary)' : 'rgba(26,22,20,0.08)',
                    background: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.62)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--caramel)' }}>
                      {origin.country.toUpperCase()}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '1.08rem', marginTop: 4 }}>{origin.region}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 2 }}>{origin.elevation}</div>
                  </div>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '999px',
                      background: origin.accent_hex,
                      border: '2px solid rgba(26,22,20,0.12)',
                    }}
                  />
                </button>
              );
            })}
          </div>

          {active && (
            <section className="editorial-card" style={{ padding: 'clamp(24px, 4vw, 40px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    padding: '6px 12px',
                    borderRadius: 999,
                    background: '#F5F3EF',
                  }}
                >
                  {active.coordinates}
                </span>
                <span style={{ fontSize: '0.84rem', color: 'var(--caramel)', fontWeight: 500 }}>
                  {active.producer}
                </span>
              </div>

              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 3.4vw, 2.9rem)', margin: '18px 0 12px', fontWeight: 400 }}>
                {active.region}, {active.country}
              </h2>

              <p style={{ fontSize: '1rem', lineHeight: 1.7, color: 'var(--ink-secondary)', margin: '0 0 26px' }}>
                {active.story}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: 14,
                  padding: '20px 0',
                  borderTop: '1px solid rgba(26,22,20,0.08)',
                  borderBottom: '1px solid rgba(26,22,20,0.08)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    <Mountain size={14} /> ELEVATION
                  </div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{active.elevation}</div>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    <Calendar size={14} /> HARVEST
                  </div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{active.harvest_window}</div>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    <Compass size={14} /> VARIETALS
                  </div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{active.varietals}</div>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    <MapPin size={14} /> CUP PROFILE
                  </div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{active.cup_profile}</div>
                </div>
              </div>

              <div style={{ marginTop: 26, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to={`/roasts?q=${encodeURIComponent(active.country)}`} className="pill-btn">
                  Shop {active.country} Roasts
                </Link>
                <Link to="/process" className="pill-btn pill-btn-outline">
                  Explore Our Process
                </Link>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
