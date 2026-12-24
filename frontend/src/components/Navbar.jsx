import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Layers, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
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
          <span>Sitehub</span>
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

            <div className="nav-actions">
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
          <div className="nav-actions">
            <Link to="/login" className="nav-text-link">
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Start for free
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
