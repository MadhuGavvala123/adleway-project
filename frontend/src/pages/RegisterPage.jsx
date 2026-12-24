import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Layers, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
              Launch your business website in minutes.
            </h2>
            <p className="auth-brand-sub">
              Create your free workspace to add business details, customize industry templates, and go live on a unique URL.
            </p>
          </div>

          <ul className="auth-brand-list">
            <li>
              <span className="auth-brand-check"><Check size={12} strokeWidth={3} /></span>
              Hospital, IT, Real Estate, Restaurant, Education &amp; Salon themes
            </li>
            <li>
              <span className="auth-brand-check"><Check size={12} strokeWidth={3} /></span>
              Customize colors, hero layout &amp; fonts
            </li>
            <li>
              <span className="auth-brand-check"><Check size={12} strokeWidth={3} /></span>
              One-time pricing with instant publishing
            </li>
          </ul>
        </aside>

        <div className="auth-form-panel">
          <div style={{ marginBottom: 22 }}>
            <h1 className="auth-form-title">Create your account</h1>
            <p className="auth-form-sub">
              Start building your first business website for free.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field">
              <label className="label" htmlFor="reg-name">
                Full name
              </label>
              <div className="auth-input-wrap">
                <User size={16} className="auth-input-icon" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  className="input auth-input"
                  placeholder="Dr. Ananya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label className="label" htmlFor="reg-email">
                Email address
              </label>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  className="input auth-input"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid" style={{ gap: 12 }}>
              <div className="field">
                <label className="label" htmlFor="reg-password">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    className="input auth-input auth-input-pw"
                    placeholder="Min. 6 chars"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="reg-confirm">
                  Confirm password
                </label>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="input auth-input"
                    placeholder="Re-enter"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?{' '}
            <Link to="/login" className="auth-switch-link">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
