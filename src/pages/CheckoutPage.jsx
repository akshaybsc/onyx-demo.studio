import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Search } from 'lucide-react';
import { formatMoney, useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { items, subtotalCents, clearCart } = useCart();
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    shippingAddress: '',
    city: '',
    postalCode: '',
    country: 'United States',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const [lookupNumber, setLookupNumber] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');

  const shippingCents = subtotalCents >= 5000 || subtotalCents === 0 ? 0 : 600;
  const totalCents = subtotalCents + shippingCents;

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (items.length === 0) {
      setError('Your cart is empty. Add a roast before checking out.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({ slug: i.slug, grind: i.grind, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete order.');
        return;
      }
      setConfirmation(data);
      clearCart();
    } catch {
      setError('Network error while submitting order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    const cleaned = lookupNumber.trim().toUpperCase();
    if (!cleaned) return;
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Order not found.');
        return;
      }
      setLookupResult(data);
    } catch {
      setLookupError('Unable to check order status.');
    }
  };

  return (
    <main className="page-shell">
      <div className="section-counter" style={{ marginBottom: 10 }}>CHECKOUT</div>
      <h1 className="display-heading" style={{ maxWidth: 640 }}>
        FRESH ROAST DISPATCH.
      </h1>

      {confirmation ? (
        <section className="editorial-card" style={{ marginTop: 32, maxWidth: 680, padding: 36 }} data-testid="order-confirmation">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#2F6842' }}>
            <CheckCircle2 size={28} />
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
              ORDER CONFIRMED · {confirmation.orderNumber}
            </span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 400, margin: '14px 0 8px' }}>
            Thank you for brewing with Onyx.
          </h2>
          <p style={{ color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
            Your coffee is scheduled for our next morning roast batch. Total charged: <strong>{formatMoney(confirmation.totalCents)}</strong>.
          </p>
          <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/roasts" className="pill-btn">Continue Exploring Roasts</Link>
            <Link to="/brew-guide" className="pill-btn pill-btn-outline">View Brew Guide</Link>
          </div>
        </section>
      ) : (
        <div className="split-layout-3">
          <form onSubmit={handleOrderSubmit} className="editorial-card" style={{ order: 1 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', fontWeight: 400, margin: '0 0 20px' }}>
              Shipping Details
            </h2>

            {error && (
              <div style={{ padding: '12px 16px', borderRadius: 12, background: '#FDECEC', color: '#8A1F1F', marginBottom: 18, fontSize: '0.88rem' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <Field label="Full Name" required value={form.customerName} onChange={(v) => setForm({ ...form, customerName: v })} />
              <Field label="Email Address" type="email" required value={form.customerEmail} onChange={(v) => setForm({ ...form, customerEmail: v })} />
              <Field label="Street Address" required value={form.shippingAddress} onChange={(v) => setForm({ ...form, shippingAddress: v })} />
              <Field label="City" required value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
              <Field label="Postal Code" required value={form.postalCode} onChange={(v) => setForm({ ...form, postalCode: v })} />
              <Field label="Country" required value={form.country} onChange={(v) => setForm({ ...form, country: v })} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
                Delivery or Roast Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Whole bean sealed for espresso aging, gate code, etc."
                style={{
                  width: '100%',
                  borderRadius: 14,
                  border: '1px solid rgba(26,22,20,0.16)',
                  padding: '12px 14px',
                  fontFamily: 'inherit',
                  fontSize: '0.9rem',
                  background: '#F5F3EF',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="pill-btn"
              style={{ marginTop: 22, padding: '14px 28px', fontSize: '0.92rem' }}
            >
              {submitting ? 'Submitting Order...' : `Place Order · ${formatMoney(totalCents)}`}
            </button>
          </form>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="editorial-card">
              <h3 style={{ margin: '0 0 14px', fontSize: '1.1rem' }}>Order Summary</h3>
              {items.length === 0 ? (
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
                  No bags in cart yet. <Link to="/roasts" style={{ textDecoration: 'underline' }}>Choose a roast</Link>.
                </p>
              ) : (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {items.map((item) => (
                      <div key={`${item.slug}-${item.grind}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                        <span>
                          {item.quantity}× {item.name} ({item.grind})
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>{formatMoney(item.price_cents * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <hr style={{ border: 'none', borderTop: '1px solid rgba(26,22,20,0.08)', margin: '14px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 6 }}>
                    <span>Shipping</span>
                    <span>{shippingCents === 0 ? 'Free' : formatMoney(shippingCents)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem' }}>
                    <span>Total</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{formatMoney(totalCents)}</span>
                  </div>
                </>
              )}
            </div>

            {/* Order Status Lookup */}
            <div className="editorial-card" style={{ background: '#EDE9E1' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>Track Existing Order</h3>
              <form onSubmit={handleLookup} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={lookupNumber}
                  onChange={(e) => setLookupNumber(e.target.value)}
                  placeholder="ONX-123456"
                  aria-label="Order number"
                  style={{
                    flex: 1,
                    borderRadius: 999,
                    border: '1px solid rgba(26,22,20,0.16)',
                    padding: '9px 14px',
                    fontSize: '0.84rem',
                    background: '#fff',
                  }}
                />
                <button type="submit" className="pill-btn pill-btn-sm" aria-label="Look up order">
                  <Search size={14} />
                </button>
              </form>
              {lookupError && <div style={{ color: '#8A1F1F', fontSize: '0.8rem', marginTop: 8 }}>{lookupError}</div>}
              {lookupResult && (
                <div style={{ marginTop: 12, fontSize: '0.84rem', background: '#fff', padding: 12, borderRadius: 12 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{lookupResult.order_number} · {lookupResult.status.toUpperCase()}</div>
                  <div style={{ color: 'var(--ink-secondary)', marginTop: 4 }}>
                    {lookupResult.customer_name} · {formatMoney(lookupResult.total_cents)}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          borderRadius: 12,
          border: '1px solid rgba(26,22,20,0.16)',
          padding: '11px 14px',
          fontSize: '0.9rem',
          background: '#F5F3EF',
          outline: 'none',
        }}
      />
    </label>
  );
}
