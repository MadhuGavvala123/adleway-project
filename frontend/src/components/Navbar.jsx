import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Layers, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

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

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-mark">
          <span className="brand-icon">
            <Layers size={15} />
          </span>
          <span>Buildit</span>
        </Link>

        {isAuthenticated ? (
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
          {isAuthenticated ? (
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
