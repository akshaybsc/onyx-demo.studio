import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Check,
  Coffee,
  Droplets,
  Flame,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import CoffeeScrollCanvas from "./components/CoffeeScrollCanvas";
import { CoffeeBagGraphic } from "./components/CoffeeStageArtwork";

gsap.registerPlugin(ScrollTrigger);

const WEEKLY_COFFEES = [
  {
    id: "ethiopia-worka",
    origin: "Gedeb, Ethiopia · Washed",
    name: "Worka Sakaro",
    shortLabel: "WORKA SAKARO",
    roastLevel: "LIGHT ROAST · FILTER",
    category: "Filter",
    notes: "Bergamot, white peach, jasmine blossom",
    price: 22,
    pouchColor: "#C59B6D",
    labelAccent: "#9D5336",
  },
  {
    id: "colombia-pink-bourbon",
    origin: "Huila, Colombia · Honey Process",
    name: "Finca El Puente",
    shortLabel: "EL PUENTE",
    roastLevel: "MEDIUM-LIGHT · OMNI",
    category: "Omni",
    notes: "Blood orange, raw cane sugar, cacao nib",
    price: 24,
    pouchColor: "#3A2216",
    labelAccent: "#C5A358",
  },
  {
    id: "kenya-nyeri",
    origin: "Nyeri, Kenya · Double Washed",
    name: "Kagumo AA",
    shortLabel: "KAGUMO AA",
    roastLevel: "LIGHT ROAST · POUR OVER",
    category: "Filter",
    notes: "Blackcurrant, hibiscus, caramelized grapefruit",
    price: 25,
    pouchColor: "#7E8E7B",
    labelAccent: "#2F3E2E",
  },
];

const GRIND_OPTIONS = ["Whole Bean", "Pour Over", "Espresso"];

const STAGE_LABELS = {
  "01": "Whole Bean",
  "02": "Precision Grind",
  "04": "Thermal Bloom",
  "05": "Slow Pour",
  "06": "In The Cup",
};

export default function App() {
  const scrollyRef = useRef(null);
  const catalogRef = useRef(null);

  const text01Ref = useRef(null);
  const text02Ref = useRef(null);
  const text04Ref = useRef(null);
  const text05Ref = useRef(null);
  const text06Ref = useRef(null);
  const latteCardsRef = useRef(null);

  const scrollProgressRef = useRef(0);

  const [stageIndex, setStageIndex] = useState("01");
  const [scrollPct, setScrollPct] = useState(0);

  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedGrinds, setSelectedGrinds] = useState({
    "ethiopia-worka": "Whole Bean",
    "colombia-pink-bourbon": "Whole Bean",
    "kenya-nyeri": "Whole Bean",
  });
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [cart, setCart] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // GSAP ScrollTrigger Choreography across 460vh
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(text01Ref.current, { opacity: 1, y: 0 });
      gsap.set(text02Ref.current, { opacity: 0, y: 28 });
      gsap.set(text04Ref.current, { opacity: 0, y: 28 });
      gsap.set(text05Ref.current, { opacity: 0, y: 28 });
      gsap.set(text06Ref.current, { opacity: 0, y: 28 });
      gsap.set(latteCardsRef.current, { opacity: 0, x: -24 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scrollyRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          onUpdate: (self) => {
            const p = self.progress;
            scrollProgressRef.current = p;
            setScrollPct(Math.round(p * 100));

            if (p < 0.22) {
              setStageIndex("01");
            } else if (p < 0.44) {
              setStageIndex("02");
            } else if (p < 0.64) {
              setStageIndex("04");
            } else if (p < 0.8) {
              setStageIndex("05");
            } else {
              setStageIndex("06");
            }
          },
        },
      });

      // 0.00 -> 0.22: Stage 01 to Stage 02 transition
      tl.to(text01Ref.current, { opacity: 0, y: -26, duration: 0.12 }, 0.14)
        .to(text02Ref.current, { opacity: 1, y: 0, duration: 0.14 }, 0.21);

      // 0.38 -> 0.48: Stage 02 -> Stage 04 (Terracotta V60 Bloom)
      tl.to(text02Ref.current, { opacity: 0, y: -24, duration: 0.1 }, 0.37)
        .to(text04Ref.current, { opacity: 1, y: 0, duration: 0.14 }, 0.44);

      // 0.56 -> 0.67: Stage 04 -> Stage 05 (Carafe Pour into Mug)
      tl.to(text04Ref.current, { opacity: 0, y: -24, duration: 0.08 }, 0.57)
        .to(text05Ref.current, { opacity: 1, y: 0, duration: 0.12 }, 0.64);

      // 0.77 -> 0.86: Stage 05 -> Stage 06 (Rosetta Latte Mug + Spec Cards)
      tl.to(text05Ref.current, { opacity: 0, y: -24, duration: 0.1 }, 0.76)
        .to(text06Ref.current, { opacity: 1, y: 0, duration: 0.14 }, 0.82)
        .to(latteCardsRef.current, { opacity: 1, x: 0, duration: 0.14 }, 0.83);
    }, scrollyRef);

    const syncStageFromScroll = () => {
      const el = scrollyRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const max = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / max));
      scrollProgressRef.current = p;
      setScrollPct(Math.round(p * 100));
      if (p < 0.22) setStageIndex("01");
      else if (p < 0.44) setStageIndex("02");
      else if (p < 0.64) setStageIndex("04");
      else if (p < 0.8) setStageIndex("05");
      else setStageIndex("06");
    };
    window.addEventListener("scroll", syncStageFromScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", syncStageFromScroll);
      ctx.revert();
    };
  }, []);

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const filteredCoffees = useMemo(() => {
    if (activeFilter === "All") return WEEKLY_COFFEES;
    return WEEKLY_COFFEES.filter((c) => c.category === activeFilter);
  }, [activeFilter]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToCatalog = () => {
    const el = catalogRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const handleExploreClick = () => {
    const wrapper = scrollyRef.current;
    if (!wrapper) {
      scrollToCatalog();
      return;
    }
    const maxScroll = wrapper.offsetHeight - window.innerHeight;
    const currentY = window.scrollY;
    if (currentY < maxScroll * 0.2) {
      window.scrollTo({ top: maxScroll * 0.32, behavior: "smooth" });
    } else if (currentY < maxScroll * 0.45) {
      window.scrollTo({ top: maxScroll * 0.54, behavior: "smooth" });
    } else if (currentY < maxScroll * 0.65) {
      window.scrollTo({ top: maxScroll * 0.72, behavior: "smooth" });
    } else if (currentY < maxScroll * 0.84) {
      window.scrollTo({ top: maxScroll * 0.92, behavior: "smooth" });
    } else {
      scrollToCatalog();
    }
  };

  const addToBag = (coffee) => {
    const grind = selectedGrinds[coffee.id] || "Whole Bean";
    setOrderPlaced(false);
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.id === coffee.id && item.grind === grind
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { ...coffee, grind, quantity: 1 }];
    });
    setRecentlyAddedId(coffee.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === coffee.id ? null : curr));
    }, 1200);
  };

  const updateQty = (id, grind, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id && item.grind === grind
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  return (
    <div className="onyx-app">
      {/* Persistent Top Header */}
      <header className="site-header">
        <div className="header-left">
          <button type="button" className="brand-wordmark" onClick={scrollToTop}>
            Onyx
          </button>
          <nav className="header-nav" aria-label="Primary">
            <button type="button" className="nav-link" onClick={scrollToCatalog}>
              Shop
            </button>
            <button type="button" className="nav-link" onClick={scrollToTop}>
              Process
            </button>
          </nav>
        </div>

        <button
          type="button"
          className="bag-pill"
          onClick={() => setIsDrawerOpen(true)}
        >
          <ShoppingBag size={14} />
          <span>Bag ({totalBagCount})</span>
        </button>
      </header>

      {/* Pinned 460vh Scroll-Scrubbed Choreography Stage */}
      <section ref={scrollyRef} className="scrolly-wrapper" aria-label="Roasting and Brewing Process">
        <div className="scrolly-sticky">
          <div className="stage-backdrop-glow" />

          {/* 8K Photorealistic 3D WebGL Coffee Stage */}
          <div className="stage-visual-center">
            <CoffeeScrollCanvas progressRef={scrollProgressRef} />
          </div>

          {/* Stage 01 Headline (Left) */}
          <div ref={text01Ref} className="stage-text-block stage-text-left">
            <p className="stage-eyebrow">01 · Micro-Lot Roasting</p>
            <h1 className="stage-headline">
              Wake
              <br />
              The Beans.
            </h1>
            <p className="stage-subcopy">
              Single-origin harvests roasted to order in small batches and rested
              to peak volatile aromatics before hitting the hopper.
            </p>
          </div>

          {/* Stage 02 Headline (Right) */}
          <div ref={text02Ref} className="stage-text-block stage-text-right">
            <p className="stage-eyebrow">02 · Precision Milling</p>
            <h2 className="stage-headline">
              Ground To
              <br />
              The Second.
            </h2>
            <p className="stage-subcopy">
              Flat-burr calibration at 420 microns unlocks uniform particle
              distribution for sweetness without bitter astringency.
            </p>
          </div>

          {/* Stage 04 Headline (Left) */}
          <div ref={text04Ref} className="stage-text-block stage-text-left">
            <p className="stage-eyebrow">04 · Thermal Extraction</p>
            <h2 className="stage-headline">
              Let It
              <br />
              Bloom.
            </h2>
            <p className="stage-subcopy">
              93°C mineral water saturates the terracotta V60 bed in a slow
              spiral, releasing trapped CO₂ for a clean, floral cup.
            </p>
          </div>

          {/* Stage 05 Headline (Right) */}
          <div ref={text05Ref} className="stage-text-block stage-text-right">
            <p className="stage-eyebrow">05 · Decant & Serve</p>
            <h2 className="stage-headline">
              Slow Is
              <br />
              Smooth.
            </h2>
            <p className="stage-subcopy">
              A measured three-minute drawdown yields luminous amber clarity
              with bright stone-fruit aromatics and a silken finish.
            </p>
          </div>

          {/* Stage 06 Headline (Right) + Floating Spec Cards (Left) */}
          <div ref={text06Ref} className="stage-text-block stage-text-right">
            <p className="stage-eyebrow">06 · Daily Ritual</p>
            <h2 className="stage-headline">
              Make Time
              <br />
              Taste Better.
            </h2>
            <p className="stage-subcopy">
              From raw green parchment to handmade stoneware, every second in the
              bar is tuned for calm morning precision.
            </p>
          </div>

          <div ref={latteCardsRef} className="latte-cards-stack">
            <div className="spec-card">
              <div className="spec-thumb">
                <Flame size={17} />
              </div>
              <div className="spec-meta">
                <span className="spec-label">Roast Profile</span>
                <span className="spec-value">Light-Medium · 11m 18s</span>
              </div>
            </div>
            <div className="spec-card">
              <div className="spec-thumb">
                <Droplets size={17} />
              </div>
              <div className="spec-meta">
                <span className="spec-label">Brew Ratio</span>
                <span className="spec-value">1 : 16 · 93°C Filtered</span>
              </div>
            </div>
            <div className="spec-card">
              <div className="spec-thumb">
                <Sparkles size={17} />
              </div>
              <div className="spec-meta">
                <span className="spec-label">Cup Notes</span>
                <span className="spec-value">Bergamot, Peach, Honey</span>
              </div>
            </div>
          </div>

          {/* Bottom-Left Stage Index & Progress */}
          <div className="stage-index">{stageIndex}</div>
          <div className="stage-progress-bar" aria-hidden="true">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${scrollPct}%` }} />
            </div>
            <span className="progress-caption">{STAGE_LABELS[stageIndex]}</span>
          </div>

          {/* Bottom-Right Explore CTA */}
          <button
            type="button"
            className="explore-pill"
            onClick={handleExploreClick}
          >
            <span>{stageIndex === "06" ? "Shop Weekly Lots" : "Explore"}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Weekly Product Catalog */}
      <section ref={catalogRef} className="catalog-section" id="shop">
        <div className="catalog-inner">
          <div className="catalog-header-row">
            <div>
              <p className="catalog-kicker">Weekly Release · Small Batch</p>
              <h2 className="catalog-title">
                Three Coffees.
                <br />
                Roasted This Week.
              </h2>
            </div>

            <div className="catalog-filter-row" role="tablist" aria-label="Roast filter">
              {["All", "Filter", "Omni"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab}
                  className={`filter-chip ${activeFilter === tab ? "active" : ""}`}
                  onClick={() => setActiveFilter(tab)}
                >
                  {tab === "All" ? "All Lots" : `${tab} Roast`}
                </button>
              ))}
            </div>
          </div>

          <div className="catalog-grid">
            {filteredCoffees.map((coffee) => {
              const isAdded = recentlyAddedId === coffee.id;
              return (
                <article key={coffee.id} className="coffee-card">
                  <div>
                    <div className="pouch-stage">
                      <CoffeeBagGraphic
                        pouchColor={coffee.pouchColor}
                        labelAccent={coffee.labelAccent}
                        shortLabel={coffee.shortLabel}
                        roastLevel={coffee.roastLevel}
                      />
                    </div>

                    <div className="coffee-meta-top">
                      <span className="coffee-roast">{coffee.roastLevel}</span>
                      <span className="coffee-price">${coffee.price}</span>
                    </div>

                    <h3 className="coffee-name">{coffee.name}</h3>
                    <p className="coffee-origin">{coffee.origin}</p>
                    <p className="coffee-notes">{coffee.notes}</p>
                  </div>

                  <div>
                    <div className="grind-pills" role="group" aria-label={`Grind for ${coffee.name}`}>
                      {GRIND_OPTIONS.map((grind) => (
                        <button
                          key={grind}
                          type="button"
                          className={`grind-pill ${
                            selectedGrinds[coffee.id] === grind ? "selected" : ""
                          }`}
                          onClick={() =>
                            setSelectedGrinds((prev) => ({
                              ...prev,
                              [coffee.id]: grind,
                            }))
                          }
                        >
                          {grind}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="add-bag-btn"
                      onClick={() => addToBag(coffee)}
                    >
                      {isAdded ? (
                        <>
                          <Check size={15} />
                          <span>Added to Bag</span>
                        </>
                      ) : (
                        <>
                          <Coffee size={15} />
                          <span>Add to Bag — ${coffee.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <span className="footer-brand">Onyx Specialty Coffee Roasters</span>
          <span className="footer-copy">
            Roasted every Monday &amp; Thursday · Single-Origin Micro-Lots · 250g Whole Bean
          </span>
        </div>
      </footer>

      {/* Slide-Over Shopping Bag Drawer */}
      {isDrawerOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setIsDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="drawer-title">Your Bag ({totalBagCount})</h2>
              <button
                type="button"
                className="drawer-close"
                aria-label="Close bag"
                onClick={() => setIsDrawerOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="drawer-items">
              {cart.length === 0 ? (
                <div className="drawer-empty">
                  {orderPlaced
                    ? "Thank you — your weekly roast reservation has been queued for Monday dispatch."
                    : "Your bag is currently empty. Select a coffee from this week’s roast to begin."}
                </div>
              ) : (
                cart.map((item) => (
                  <div key={`${item.id}-${item.grind}`} className="drawer-item">
                    <CoffeeBagGraphic
                      pouchColor={item.pouchColor}
                      labelAccent={item.labelAccent}
                      shortLabel={item.shortLabel}
                      roastLevel={item.roastLevel}
                      size="thumb"
                    />
                    <div className="drawer-item-info">
                      <div className="drawer-item-name">{item.name}</div>
                      <div className="drawer-item-sub">
                        {item.grind} · ${item.price} each
                      </div>
                      <div className="qty-controls">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Decrease quantity"
                          onClick={() => updateQty(item.id, item.grind, -1)}
                        >
                          <Minus size={12} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Increase quantity"
                          onClick={() => updateQty(item.id, item.grind, 1)}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 500 }}>
                      ${item.price * item.quantity}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="drawer-footer">
              {orderPlaced && cart.length > 0 && (
                <div className="checkout-confirmation">
                  Roast order confirmed! Your fresh lots will ship within 24 hours of roasting.
                </div>
              )}
              <div className="drawer-subtotal-row">
                <span>Subtotal</span>
                <span className="drawer-subtotal-amount">${subtotal}</span>
              </div>
              <button
                type="button"
                className="checkout-btn"
                disabled={cart.length === 0}
                onClick={() => {
                  setOrderPlaced(true);
                  setCart([]);
                }}
              >
                Complete Roast Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
