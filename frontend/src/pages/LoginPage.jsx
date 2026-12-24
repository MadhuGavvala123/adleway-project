import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state && location.state.from) || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="auth-wrap">
      <div className="card auth-card">
        <div style={{ marginBottom: 24 }}>
          <span className="eyebrow" style={{ marginBottom: 12 }}>Client Portal</span>
          <h1 style={{ fontFamily: 'var(--font-display)', margin: '0 0 6px', fontSize: 26, fontWeight: 700, letterSpacing: '-0.025em' }}>
            Log in to Sitehub
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#5f6672' }}>
            Manage your business websites, plans, and live updates.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field">
            <label className="label" htmlFor="login-email">
              Email address <span className="req">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              required
              className="input"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label" htmlFor="login-password">
              Password <span className="req">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              required
              className="input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Signing in...' : 'Log in'}
          </button>
        </form>

        <p style={{ marginTop: 22, textAlign: 'center', fontSize: 13, color: '#5a5a5a' }}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={{ color: '#166aea', fontWeight: 500 }}>
            Start for free
          </Link>
        </p>
      </div>
    </div>
  );
}
