import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import CoffeeBagArt from '../components/CoffeeBagArt';
import { formatMoney, useCart } from '../context/CartContext';

const ROAST_FILTERS = ['All', 'Light', 'Light-Medium', 'Medium'];
const PROCESS_FILTERS = ['All', 'Washed', 'Anaerobic', 'Natural', 'Decaf'];

export default function RoastsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [roast, setRoast] = useState('All');
  const [processFilter, setProcessFilter] = useState('All');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGrinds, setSelectedGrinds] = useState({});
  const [detailProduct, setDetailProduct] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (roast !== 'All') params.set('roast', roast);
    if (processFilter !== 'All') params.set('process', processFilter);

    fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [query, roast, processFilter]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim()) setSearchParams({ q: val.trim() });
    else setSearchParams({});
  };

  return (
    <main className="page-shell">
      <div className="section-counter" style={{ marginBottom: 10 }}>06 · ROASTS</div>
      <h1 className="display-heading" style={{ maxWidth: 740 }}>
        SMALL-BATCH ROASTS. SHIPPED WITHIN 24 HOURS.
      </h1>

      {/* Search & Filter Controls */}
      <div
        className="editorial-card"
        style={{
          marginTop: 28,
          padding: '18px 22px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search origin, tasting note, or roast..."
            aria-label="Search roasts"
            style={{
              width: '100%',
              padding: '10px 14px 10px 38px',
              borderRadius: 999,
              border: '1px solid rgba(26,22,20,0.16)',
              background: '#F5F3EF',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: 'var(--ink-secondary)', marginRight: 4 }}>
            <SlidersHorizontal size={14} /> Roast:
          </span>
          {ROAST_FILTERS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoast(r)}
              className={`pill-btn pill-btn-sm ${roast === r ? '' : 'pill-btn-outline'}`}
            >
              {r}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginRight: 4 }}>Process:</span>
          {PROCESS_FILTERS.map((proc) => (
            <button
              key={proc}
              type="button"
              onClick={() => setProcessFilter(proc)}
              className={`pill-btn pill-btn-sm ${processFilter === proc ? '' : 'pill-btn-outline'}`}
            >
              {proc}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <p style={{ marginTop: 40, color: 'var(--ink-secondary)' }}>Loading freshly roasted lots...</p>
      ) : products.length === 0 ? (
        <div className="editorial-card" style={{ marginTop: 32, textAlign: 'center', padding: 48 }}>
          <p style={{ margin: '0 0 16px', color: 'var(--ink-secondary)' }}>
            No roasts matched your current filter.
          </p>
          <button
            type="button"
            className="pill-btn"
            onClick={() => {
              setQuery('');
              setRoast('All');
              setProcessFilter('All');
              setSearchParams({});
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid-3" style={{ marginTop: 32 }}>
          {products.map((product) => {
            const grind = selectedGrinds[product.slug] || 'Whole Bean';
            return (
              <article key={product.id} className="pouch-card" style={{ background: '#FFFFFF' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{product.badge}</span>
                  <span>{product.altitude}</span>
                </div>

                <div onClick={() => setDetailProduct(product)} style={{ cursor: 'pointer' }}>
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
                    <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>{product.name}</h2>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                      {formatMoney(product.price_cents)}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 10px', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    {product.subtitle}
                  </p>
                  <p style={{ margin: '0 0 14px', fontSize: '0.85rem', lineHeight: 1.55, color: 'var(--ink-secondary)' }}>
                    {product.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                    {product.tasting_notes.map((note) => (
                      <span
                        key={note}
                        style={{
                          fontSize: '0.72rem',
                          padding: '4px 10px',
                          borderRadius: 999,
                          background: '#F5F3EF',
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
                      border: '1px solid rgba(26,22,20,0.16)',
                      background: '#F5F3EF',
                      padding: '10px 14px',
                      fontSize: '0.82rem',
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
                    Add to Cart
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {detailProduct && (
        <div
          onClick={() => setDetailProduct(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            background: 'rgba(26,22,20,0.45)',
            backdropFilter: 'blur(4px)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="editorial-card"
            style={{ maxWidth: 640, width: '100%', background: '#F5F3EF', position: 'relative' }}
          >
            <button
              type="button"
              onClick={() => setDetailProduct(null)}
              aria-label="Close roast details"
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                width: 34,
                height: 34,
                borderRadius: '999px',
                border: '1px solid rgba(26,22,20,0.16)',
                background: '#fff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={16} />
            </button>

            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--caramel)' }}>
              {detailProduct.badge}
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 400, margin: '6px 0' }}>
              {detailProduct.name}
            </h2>
            <p style={{ color: 'var(--ink-secondary)', marginTop: 0 }}>{detailProduct.description}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, margin: '18px 0' }}>
              <div style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>RATIO</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{detailProduct.brew_ratio}</div>
              </div>
              <div style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>TEMP</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{detailProduct.brew_temp_c}°C</div>
              </div>
              <div style={{ background: '#fff', padding: 12, borderRadius: 12 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>VARIETAL</div>
                <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{detailProduct.varietal}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 22 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 600 }}>
                {formatMoney(detailProduct.price_cents)} · {detailProduct.weight_grams}g
              </span>
              <button
                type="button"
                className="pill-btn"
                onClick={() => {
                  addToCart(detailProduct, selectedGrinds[detailProduct.slug] || 'Whole Bean', 1);
                  setDetailProduct(null);
                }}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
