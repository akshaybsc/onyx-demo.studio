import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CoffeeScrollCanvas from '../components/CoffeeScrollCanvas';
import CoffeeBagArt from '../components/CoffeeBagArt';
import { formatMoney, useCart } from '../context/CartContext';

const RAIL_CHAPTERS = [
  { id: '01', label: '01', targetP: 0.04 },
  { id: '02', label: '02', targetP: 0.34 },
  { id: '04', label: '04', targetP: 0.56 },
  { id: '06', label: '06', targetP: 0.88 },
];

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function SpecThumbBean() {
  return (
    <svg viewBox="0 0 36 36" width="26" height="26" aria-hidden="true">
      <rect width="36" height="36" rx="7" fill="#F2EFE9" />
      <g transform="translate(18, 18) rotate(-18)">
        <ellipse cx="0" cy="0" rx="6.5" ry="10" fill="#4A2B18" />
        <path d="M -0.5 -8.5 C 2 -3, -2 3, 0.5 8.5" stroke="#1E0F08" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function SpecThumbDripper() {
  return (
    <svg viewBox="0 0 36 36" width="26" height="26" aria-hidden="true">
      <rect width="36" height="36" rx="7" fill="#F2EFE9" />
      <path d="M10 10 L26 10 L21 20 L15 20 Z" fill="#9D5336" />
      <rect x="14" y="20" width="8" height="3" rx="1" fill="#C9A276" />
      <path d="M13 23 L23 23 L25 29 L11 29 Z" fill="#D8D4CC" opacity="0.85" />
    </svg>
  );
}

function SpecThumbCup() {
  return (
    <svg viewBox="0 0 36 36" width="26" height="26" aria-hidden="true">
      <rect width="36" height="36" rx="7" fill="#F2EFE9" />
      <path d="M10 13 L26 13 L24 27 Q18 29 12 27 Z" fill="#EAE4D8" stroke="#CFC7B8" strokeWidth="0.8" />
      <ellipse cx="18" cy="13" rx="8" ry="2.6" fill="#8B552B" />
      <ellipse cx="18" cy="13" rx="4.2" ry="1.3" fill="#FAF6EE" />
    </svg>
  );
}

export default function HomePage() {
  const trackRef = useRef(null);
  const progressRef = useRef(0);
  const [scrollP, setScrollP] = useState(0);
  const [showRail, setShowRail] = useState(true);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [selectedGrinds, setSelectedGrinds] = useState({});
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/products?featured=true')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setFeaturedProducts(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateFromScroll = () => {
      rafId = null;
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const rawP = clamp01(-rect.top / scrollable);

      progressRef.current = rawP;
      setScrollP(rawP);
      setShowRail(rect.bottom > window.innerHeight * 0.45);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToProgress = (targetP) => {
    const track = trackRef.current;
    if (!track) return;
    const trackTop = window.scrollY + track.getBoundingClientRect().top;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: trackTop + scrollable * clamp01(targetP),
      behavior: 'smooth',
    });
  };

  const jumpToLineup = () => {
    const el = document.getElementById('weekly-roasts');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Active stage index matching the uploaded video (01 -> 02 -> 04 -> 06)
  let activeSection = '01';
  if (scrollP >= 0.24 && scrollP < 0.47) activeSection = '02';
  else if (scrollP >= 0.47 && scrollP < 0.72) activeSection = '04';
  else if (scrollP >= 0.72) activeSection = '06';

  const opacity01 = Math.max(0, 1 - Math.max(0, (scrollP - 0.08) / 0.11));
  const opacity02 =
    scrollP < 0.22
      ? 0
      : scrollP < 0.3
        ? (scrollP - 0.22) / 0.08
        : scrollP < 0.4
          ? 1
          : Math.max(0, 1 - (scrollP - 0.4) / 0.06);
  const opacity04 =
    scrollP < 0.47
      ? 0
      : scrollP < 0.53
        ? (scrollP - 0.47) / 0.06
        : scrollP < 0.63
          ? 1
          : Math.max(0, 1 - (scrollP - 0.63) / 0.05);
  const opacity06 =
    scrollP < 0.76
      ? 0
      : Math.min(1, (scrollP - 0.76) / 0.09);

  return (
    <main>
      {/* Far-right subtle vertical scroll progress rail */}
      {showRail && (
        <aside className="scroll-rail" aria-label="Story Chapter Progress">
          {RAIL_CHAPTERS.map((chap) => (
            <button
              key={chap.id}
              type="button"
              className={`scroll-rail-item ${activeSection === chap.id ? 'is-active' : ''}`}
              onClick={() => scrollToProgress(chap.targetP)}
              aria-label={`Jump to section ${chap.label}`}
            >
              <span className="scroll-rail-label">{chap.label}</span>
              <span className="scroll-rail-tick" />
            </button>
          ))}
        </aside>
      )}

      {/* Pinned Scroll-Scrubbed Stage (460vh track per reference video & PDF) */}
      <section ref={trackRef} className="story-track" aria-label="Onyx Interactive Coffee Story">
        <div className="story-sticky">
          <div className="story-canvas-layer">
            <CoffeeScrollCanvas progressRef={progressRef} />
          </div>

          <div className="story-overlay-layer">
            {/* Stage Typography Grid matching video composition */}
            <div className="story-stage-grid">
              {/* Left Column: Stage 01, Stage 04, or Stage 06 Spec Cards */}
              <div className="story-col-left">
                {opacity01 > 0.02 && (
                  <div
                    className="story-copy-block"
                    style={{
                      opacity: opacity01,
                      transform: `translateY(${(1 - opacity01) * -14}px)`,
                    }}
                  >
                    <h1 className="display-heading">
                      WAKE
                      <br />
                      THE
                      <br />
                      BEANS.
                    </h1>
                  </div>
                )}

                {opacity04 > 0.02 && (
                  <div
                    className="story-copy-block"
                    style={{
                      position: 'absolute',
                      left: 0,
                      opacity: opacity04,
                      transform: `translateY(${(1 - opacity04) * 14}px)`,
                    }}
                  >
                    <h2 className="display-heading" style={{ color: 'rgba(20, 20, 20, 0.54)' }}>
                      LET IT
                      <br />
                      BLOOM.
                    </h2>
                  </div>
                )}

                {opacity06 > 0.02 && (
                  <div
                    className="spec-cards-stack"
                    style={{
                      position: 'absolute',
                      left: 0,
                      opacity: opacity06,
                      transform: `translateY(${(1 - opacity06) * 20}px)`,
                    }}
                  >
                    <button
                      type="button"
                      className="spec-card"
                      onClick={() => navigate('/brew-guide')}
                    >
                      <span className="spec-thumb">
                        <SpecThumbBean />
                      </span>
                      <div>
                        <div className="spec-value">1:16 Ratio</div>
                        <div className="spec-label">Single-origin dose</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className="spec-card"
                      onClick={() => navigate('/brew-guide')}
                    >
                      <span className="spec-thumb">
                        <SpecThumbDripper />
                      </span>
                      <div>
                        <div className="spec-value">93°C Pour</div>
                        <div className="spec-label">Slow bloom extraction</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className="spec-card"
                      onClick={() => navigate('/brew-guide')}
                    >
                      <span className="spec-thumb">
                        <SpecThumbCup />
                      </span>
                      <div>
                        <div className="spec-value">200g Yield</div>
                        <div className="spec-label">Velvet rosetta finish</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              <div className="story-col-spacer" />

              {/* Right Column: Stage 02 & Stage 06 Stacked Serif Headlines */}
              <div className="story-col-right">
                {opacity02 > 0.02 && (
                  <div
                    className="story-copy-block"
                    style={{
                      position: 'absolute',
                      right: 0,
                      opacity: opacity02,
                      transform: `translateY(${(1 - opacity02) * 16}px)`,
                    }}
                  >
                    <h2 className="display-heading">
                      GROUND
                      <br />
                      TO
                      <br />
                      THE
                      <br />
                      SECOND.
                    </h2>
                  </div>
                )}

                {opacity06 > 0.02 && (
                  <div
                    className="story-copy-block"
                    style={{
                      position: 'absolute',
                      right: 0,
                      opacity: opacity06,
                      transform: `translateY(${(1 - opacity06) * 16}px)`,
                    }}
                  >
                    <h2 className="display-heading">
                      MAKE
                      <br />
                      TIME
                      <br />
                      TASTE
                      <br />
                      BETTER.
                    </h2>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Row: Editorial Serif Section Index (bottom-left) + Pill CTA (bottom-right) */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: 12 }}>
              <div className="section-counter" data-testid="active-section-counter">
                {activeSection}
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {scrollP < 0.72 ? (
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() => {
                      const nextP =
                        scrollP < 0.24 ? 0.34 : scrollP < 0.47 ? 0.56 : 0.88;
                      scrollToProgress(nextP);
                    }}
                  >
                    <span>Explore</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <>
                    <Link to="/brew-guide" className="pill-btn pill-btn-outline">
                      Brew Guide
                    </Link>
                    <button type="button" className="pill-btn" onClick={jumpToLineup}>
                      Order Now
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Post-Stage Product Showcase: THREE COFFEES. ROASTED THIS WEEK. */}
      <section id="weekly-roasts" className="product-showcase-section">
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>
          <div className="section-counter" style={{ marginBottom: 14 }}>
            06
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20 }}>
            <h2 className="display-heading" style={{ maxWidth: 720 }}>
              THREE COFFEES.
              <br />
              ROASTED THIS WEEK.
            </h2>
            <Link to="/roasts" className="pill-btn pill-btn-outline">
              Shop All Roasts
            </Link>
          </div>

          <div className="product-grid-3">
            {featuredProducts.map((product) => {
              const grind = selectedGrinds[product.slug] || 'Whole Bean';
              return (
                <article key={product.id} className="pouch-card" data-testid={`featured-card-${product.slug}`}>
                  <div className="pouch-stage">
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.68rem',
                        letterSpacing: '0.07em',
                        textTransform: 'uppercase',
                        color: 'var(--ink-secondary)',
                        marginBottom: 4,
                      }}
                    >
                      <span>{product.badge}</span>
                      <span>{product.weight_grams}g</span>
                    </div>

                    <CoffeeBagArt
                      bagColor={product.bag_color}
                      name={product.name}
                      origin={product.origin_country}
                      roastLevel={product.roast_level}
                      price={formatMoney(product.price_cents)}
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <h3
                        style={{
                          margin: 0,
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.55rem',
                          fontWeight: 500,
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {product.name}
                      </h3>
                      <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                        {formatMoney(product.price_cents)}
                      </span>
                    </div>
                    <p style={{ margin: '4px 0 12px', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                      {product.subtitle}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                      {product.tasting_notes.map((note) => (
                        <span
                          key={note}
                          style={{
                            fontSize: '0.7rem',
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: '#F2F1ED',
                            color: 'var(--ink-primary)',
                          }}
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <select
                      aria-label={`Select grind for ${product.name}`}
                      value={grind}
                      onChange={(e) => setSelectedGrinds((prev) => ({ ...prev, [product.slug]: e.target.value }))}
                      style={{
                        flex: 1,
                        borderRadius: 999,
                        border: '1px solid rgba(20,20,20,0.14)',
                        background: '#fff',
                        padding: '9px 14px',
                        fontSize: '0.78rem',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      <option value="Whole Bean">Whole Bean</option>
                      <option value="Pour-Over">Pour-Over</option>
                      <option value="Espresso">Espresso</option>
                      <option value="French Press">French Press</option>
                    </select>

                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => addToCart(product, grind, 1)}
                    >
                      Add to Bag
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
