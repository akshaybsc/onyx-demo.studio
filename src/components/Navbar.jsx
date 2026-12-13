import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const navLinks = [
  { to: '/roasts', label: 'Shop' },
  { to: '/process', label: 'Process' },
  { to: '/origin', label: 'Origin' },
  { to: '/journal', label: 'Journal' },
];

export default function Navbar() {
  const { itemCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="onyx-nav">
        <div className="onyx-nav-left">
          <Link to="/" className="onyx-logo" aria-label="Onyx Coffee Home">
            Onyx.
          </Link>

          <nav className="onyx-nav-links" aria-label="Primary Navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `onyx-nav-link ${isActive ? 'active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            <span style={{ fontSize: '0.78rem', fontWeight: 500 }}>Menu</span>
          </button>

          <button
            type="button"
            className="pill-btn pill-btn-sm"
            onClick={openDrawer}
            data-testid="cart-button"
          >
            Bag ({itemCount})
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            top: '64px',
            left: 0,
            right: 0,
            zIndex: 59,
            background: '#F8F8F6',
            borderBottom: '1px solid rgba(20,20,20,0.08)',
            padding: '20px 24px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              style={{
                fontSize: '1.1rem',
                fontWeight: 500,
                padding: '6px 0',
                borderBottom: '1px solid rgba(20,20,20,0.06)',
              }}
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink
            to="/brew-guide"
            onClick={() => setMobileOpen(false)}
            style={{ fontSize: '1rem', color: 'var(--ink-secondary)', paddingTop: '4px' }}
          >
            Brew Guide
          </NavLink>
        </div>
      )}
    </>
  );
}
