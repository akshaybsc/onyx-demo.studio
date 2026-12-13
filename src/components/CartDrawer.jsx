import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatMoney, useCart } from '../context/CartContext';

export default function CartDrawer() {
  const { items, itemCount, subtotalCents, isDrawerOpen, closeDrawer, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const freeShippingThreshold = 5000;
  const remaining = Math.max(0, freeShippingThreshold - subtotalCents);
  const progress = Math.min(100, Math.round((subtotalCents / freeShippingThreshold) * 100));

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        display: 'flex',
        justifyContent: 'flex-end',
        background: 'rgba(26, 22, 20, 0.38)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(440px, 100vw)',
          height: '100%',
          background: '#F5F3EF',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: '1px solid rgba(26,22,20,0.1)',
          boxShadow: '-20px 0 50px rgba(0,0,0,0.15)',
        }}
      >
        <div
          style={{
            padding: '22px 24px',
            borderBottom: '1px solid rgba(26,22,20,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', lineHeight: 1 }}>
              Your Bag ({itemCount})
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '4px' }}>
              Roasted to order · Ships within 24 hours
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            style={{
              width: 36,
              height: 36,
              borderRadius: '999px',
              border: '1px solid rgba(26,22,20,0.15)',
              background: '#fff',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '14px 24px', background: '#ECE8E0' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-primary)', marginBottom: '8px' }}>
            {remaining === 0
              ? 'Complimentary express shipping unlocked.'
              : `Add ${formatMoney(remaining)} more for complimentary shipping.`}
          </div>
          <div style={{ height: 4, background: 'rgba(26,22,20,0.1)', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'var(--espresso)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 16px', color: 'var(--ink-secondary)' }}>
              <ShoppingBag size={36} strokeWidth={1.3} style={{ marginBottom: 12, opacity: 0.6 }} />
              <p style={{ margin: '0 0 18px', fontSize: '0.95rem' }}>
                Your coffee hopper is empty. Explore this week’s three fresh roasts.
              </p>
              <button
                type="button"
                className="pill-btn"
                onClick={() => {
                  closeDrawer();
                  navigate('/roasts');
                }}
              >
                Browse Roasts
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {items.map((item) => (
                <div
                  key={`${item.slug}-${item.grind}`}
                  style={{
                    background: '#fff',
                    borderRadius: 16,
                    padding: '14px 16px',
                    border: '1px solid rgba(26,22,20,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 58,
                      borderRadius: 8,
                      background: item.bag_hex || '#2B1E17',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      padding: 6,
                    }}
                  >
                    <div style={{ width: '100%', height: 22, background: '#F5F3EF', borderRadius: 2 }} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                      {item.grind} · {item.weight_grams}g
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.slug, item.grind, -1)}
                        aria-label={`Decrease quantity for ${item.name}`}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '999px',
                          border: '1px solid rgba(26,22,20,0.16)',
                          background: '#F5F3EF',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', minWidth: 18, textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.slug, item.grind, 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '999px',
                          border: '1px solid rgba(26,22,20,0.16)',
                          background: '#F5F3EF',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                      {formatMoney(item.price_cents * item.quantity)}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.slug, item.grind)}
                      aria-label={`Remove ${item.name}`}
                      style={{
                        marginTop: 12,
                        background: 'none',
                        border: 'none',
                        color: 'var(--ink-muted)',
                        padding: 4,
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div style={{ padding: '20px 24px 28px', borderTop: '1px solid rgba(26,22,20,0.08)', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--ink-secondary)' }}>Subtotal</span>
              <span style={{ fontWeight: 600 }}>{formatMoney(subtotalCents)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              <span>Estimated Shipping</span>
              <span>{remaining === 0 ? 'Free' : '$6.00'}</span>
            </div>
            <button
              type="button"
              className="pill-btn"
              style={{ width: '100%', padding: '14px 20px', fontSize: '0.9rem' }}
              onClick={() => {
                closeDrawer();
                navigate('/checkout');
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
