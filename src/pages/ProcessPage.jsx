import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const PROCESS_STAGES = [
  {
    num: '01',
    title: 'WAKE THE BEANS.',
    subtitle: 'Green Selection & Precision Roasting',
    metrics: 'Charge 198°C · 11:20 Drop · 14.5% Development',
    description:
      'Every Monday we sample-roast incoming parchment lots and log infrared bean-probe telemetry. Roasting light-to-medium preserves volatile floral aromatics while caramelizing natural cane sugars.',
  },
  {
    num: '02',
    title: 'GROUND TO THE SECOND.',
    subtitle: 'Flat-Burr Calibration & Borosilicate Dosing',
    metrics: '80mm DLC Burrs · 650 µm Filter / 240 µm Espresso',
    description:
      'Uniform particle size distribution is the secret behind sweet extraction. Each lot is rested 72 hours, then ground into static-free borosilicate glass hoppers fitted with brass dosing taps.',
  },
  {
    num: '05',
    title: 'SLOW IS SMOOTH.',
    subtitle: 'Laminar Pour-Over & Thermal Stability',
    metrics: '1:16 Ratio · 93°C Soft Water · 200g Yield',
    description:
      'Inside our ribbed ceramic dripper with an oiled oak collar, 93°C water saturates freshly ground coffee at a calm 4g/sec flow—revealing layered bergamot, stone fruit, and clean sweetness.',
  },
  {
    num: '06',
    title: 'MAKE TIME TASTE BETTER.',
    subtitle: 'Espresso Emulsion & Stoneware Craft',
    metrics: '9 Bar · 18g In / 36g Out · 60°C Micro-Foam',
    description:
      'Steamed milk and rich crema meet inside speckled stoneware mugs, sealing aromatics under a glossy rosetta micro-foam crown.',
  },
];

const GRIND_PRESETS = [
  { name: 'Espresso', microns: '240 µm', ratio: '1:2', time: '0:29', note: 'Syrupy crema, dark cacao & caramel integration.' },
  { name: 'Pour-Over', microns: '650 µm', ratio: '1:16', time: '2:45', note: 'Crystalline clarity, bergamot & stone fruit lift.' },
  { name: 'Glass Carafe', microns: '750 µm', ratio: '1:16', time: '3:30', note: 'Balanced two-cup carafe body and clean finish.' },
  { name: 'Immersion', microns: '920 µm', ratio: '1:15', time: '4:00', note: 'Velvety mouthfeel with deep roasted almond sweetness.' },
];

export default function ProcessPage() {
  const [activeGrind, setActiveGrind] = useState(GRIND_PRESETS[1]);

  return (
    <main className="page-shell">
      <div className="section-counter" style={{ marginBottom: 10 }}>02 · PROCESS</div>
      <h1 className="display-heading" style={{ maxWidth: 780 }}>
        FROM WHOLE BEAN TO ROSETTA POUR.
      </h1>
      <p style={{ maxWidth: 640, color: 'var(--ink-secondary)', lineHeight: 1.65, marginTop: 16 }}>
        Our roasting and extraction discipline turns agricultural nuance into repeatable daily ritual. Explore each stage of the Onyx workflow and dial in your burr geometry below.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22, marginTop: 40 }}>
        {PROCESS_STAGES.map((stage) => (
          <article key={stage.num} className="editorial-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span className="section-counter">{stage.num}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--caramel)' }}>
                  STAGE {stage.num}
                </span>
              </div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 6px' }}>
                {stage.title}
              </h2>
              <div style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--caramel)', marginBottom: 12 }}>
                {stage.subtitle}
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.62, color: 'var(--ink-secondary)', margin: 0 }}>
                {stage.description}
              </p>
            </div>
            <div
              style={{
                marginTop: 20,
                paddingTop: 14,
                borderTop: '1px solid rgba(26,22,20,0.08)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.74rem',
                color: 'var(--ink-primary)',
              }}
            >
              {stage.metrics}
            </div>
          </article>
        ))}
      </div>

      {/* Interactive Burr Calibration Lab */}
      <section className="editorial-card" style={{ marginTop: 36, background: '#EDE9E1', padding: 'clamp(24px, 4vw, 40px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="section-counter" style={{ marginBottom: 8 }}>CALIBRATION MATRIX</div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 400, margin: 0 }}>
              Grind Geometry & Extraction Targets
            </h2>
          </div>
          <Link to="/brew-guide" className="pill-btn">
            Open Interactive Brew Calculator
          </Link>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 24 }}>
          {GRIND_PRESETS.map((preset) => {
            const selected = activeGrind.name === preset.name;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => setActiveGrind(preset)}
                className={`pill-btn pill-btn-sm ${selected ? '' : 'pill-btn-outline'}`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 22,
            background: '#FFFFFF',
            borderRadius: 16,
            padding: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 18,
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>PARTICLE TARGET</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: 4 }}>{activeGrind.microns}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>BREW RATIO</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: 4 }}>{activeGrind.ratio}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>TARGET TIME</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: 4 }}>{activeGrind.time}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>CUP RESULT</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 4, lineHeight: 1.45 }}>{activeGrind.note}</div>
          </div>
        </div>
      </section>
    </main>
  );
}
