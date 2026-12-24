import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Layers, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state && location.state.from) || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-shell">
      <div className="auth-split-card">
        <aside className="auth-brand-panel">
          <div>
            <Link to="/" className="auth-brand-logo">
              <span className="brand-icon">
                <Layers size={15} />
              </span>
              <span>Buildit</span>
            </Link>
            <h2 className="auth-brand-title">
              Welcome back to your website studio.
            </h2>
            <p className="auth-brand-sub">
              Manage all your live business URLs, edit details beside a real-time preview, and publish updates in seconds.
            </p>
          </div>

          <ul className="auth-brand-list">
            <li>
              <span className="auth-brand-check"><Check size={12} strokeWidth={3} /></span>
              Independent live URLs for every plan
            </li>
            <li>
              <span className="auth-brand-check"><Check size={12} strokeWidth={3} /></span>
              Instant side-by-side preview editing
            </li>
            <li>
              <span className="auth-brand-check"><Check size={12} strokeWidth={3} /></span>
              Verified Razorpay checkout &amp; receipts
            </li>
          </ul>
        </aside>

        <div className="auth-form-panel">
          <div style={{ marginBottom: 26 }}>
            <h1 className="auth-form-title">Log in</h1>
            <p className="auth-form-sub">
              Enter your account details to continue to your Buildit workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field">
              <label className="label" htmlFor="login-email">
                Email address
              </label>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  required
                  className="input auth-input"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label className="label" htmlFor="login-password">
                Password
              </label>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input auth-input auth-input-pw"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Log in'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-switch-text">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="auth-switch-link">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
