import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Layers, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LANDING_NAV_ITEMS = [
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'industries', label: 'Industries' },
  { id: 'features', label: 'Features' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'support', label: 'FAQs' },
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const isLanding = location.pathname === '/';

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!isLanding) {
      setActiveSection('');
      return;
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
      const offset = window.scrollY + 140;
      let current = '';
      for (const item of LANDING_NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= offset) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLanding]);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className={`navbar ${isLanding ? 'navbar-landing' : ''} ${isLanding && scrolled ? 'is-scrolled' : ''}`}>
      <div className="container navbar-inner">
        <Link to="/" className="brand-mark">
          <span className="brand-icon">
            <Layers size={15} />
          </span>
          <span>Buildit</span>
        </Link>

        {isLanding ? (
          <>
            <nav className="nav-links" aria-label="Landing page sections">
              {LANDING_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link nav-link-btn ${activeSection === item.id ? 'active' : ''}`}
                  onClick={() => scrollToSection(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="nav-actions nav-actions-desktop">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="btn btn-primary btn-sm">
                    Workspace
                  </Link>
                  <button
                    type="button"
                    className="nav-text-link"
                    style={{ border: 0, background: 'transparent', cursor: 'pointer' }}
                    onClick={handleLogout}
                  >
                    <LogOut size={14} />
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="nav-text-link">
                    Log in
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm">
                    Start for free
                  </Link>
                </>
              )}
            </div>
          </>
        ) : isAuthenticated ? (
          <>
            <nav className="nav-links">
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Website
              </NavLink>
              <NavLink to="/business-form" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Details
              </NavLink>
              <NavLink to="/templates" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Templates
              </NavLink>
            </nav>

            <div className="nav-actions nav-actions-desktop">
              <span className="user-pill" title={user?.email}>
                {user?.name}
              </span>
              <button type="button" className="nav-text-link" style={{ border: 0, background: 'transparent', cursor: 'pointer' }} onClick={handleLogout}>
                <LogOut size={14} />
                Log out
              </button>
            </div>
          </>
        ) : (
          <div className="nav-actions nav-actions-desktop">
            <Link to="/login" className="nav-text-link">
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Start for free
            </Link>
          </div>
        )}

        <button
          type="button"
          className="nav-hamburger-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu-panel">
          {isLanding ? (
            <>
              {LANDING_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-menu-link mobile-menu-btn ${activeSection === item.id ? 'active' : ''}`}
                  onClick={() => scrollToSection(item.id)}
                >
                  {item.label}
                </button>
              ))}
              <div className="mobile-menu-auth" style={{ marginTop: 8, paddingTop: 10, borderTop: '1px solid rgba(255, 255, 255, 0.12)' }}>
                {isAuthenticated ? (
                  <>
                    <Link to="/dashboard" className="btn btn-primary" style={{ width: '100%' }}>
                      Open Workspace
                    </Link>
                    <button type="button" className="mobile-menu-logout" style={{ marginTop: 0 }} onClick={handleLogout}>
                      <LogOut size={15} />
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn btn-secondary" style={{ width: '100%' }}>
                      Log in
                    </Link>
                    <Link to="/register" className="btn btn-primary" style={{ width: '100%' }}>
                      Start for free
                    </Link>
                  </>
                )}
              </div>
            </>
          ) : isAuthenticated ? (
            <>
              <div className="mobile-menu-user">
                <div className="mobile-menu-user-name">{user?.name}</div>
                {user?.email && <div className="mobile-menu-user-email">{user.email}</div>}
              </div>
              <NavLink to="/dashboard" className={({ isActive }) => `mobile-menu-link ${isActive ? 'active' : ''}`}>
                Website
              </NavLink>
              <NavLink to="/business-form" className={({ isActive }) => `mobile-menu-link ${isActive ? 'active' : ''}`}>
                Details
              </NavLink>
              <NavLink to="/templates" className={({ isActive }) => `mobile-menu-link ${isActive ? 'active' : ''}`}>
                Templates
              </NavLink>
              <button type="button" className="mobile-menu-logout" onClick={handleLogout}>
                <LogOut size={15} />
                Log out
              </button>
            </>
          ) : (
            <div className="mobile-menu-auth">
              <Link to="/login" className="btn btn-secondary" style={{ width: '100%' }}>
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ width: '100%' }}>
                Start for free
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
