import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Layers, LogOut, User } from 'lucide-react';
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
          <span>SiteCraft</span>
        </Link>

        {isAuthenticated ? (
          <>
            <nav className="nav-links">
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
              <NavLink to="/business-form" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Business Form
              </NavLink>
              <NavLink to="/templates" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Templates
              </NavLink>
            </nav>

            <div className="nav-actions">
              <div className="user-pill" title={user?.email}>
                <User size={14} />
                <span>{user?.name}</span>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOut size={14} />
                Logout
              </button>
            </div>
          </>
        ) : (
          <div className="nav-actions">
            <Link to="/login" className="btn btn-ghost btn-sm">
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
