import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Layers,
  Sparkles,
  UserCheck,
  PenTool,
  LayoutGrid,
  CreditCard,
  Globe,
} from 'lucide-react';
import { getIndustries, getTemplates } from '../api/themes/themesApi';
import { DynamicIcon } from '../utils/industryIcons';
import { formatINR } from '../utils/media';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [industries, setIndustries] = useState([]);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    Promise.all([getIndustries(), getTemplates()])
      .then(([indRes, tplRes]) => {
        setIndustries(indRes.themes || []);
        setTemplates(tplRes.templates || []);
      })
      .catch(() => {});
  }, []);

  return (
    <div>

      <section className="wx-hero">
        <div className="container">
          <span className="eyebrow" style={{ marginBottom: 22 }}>
            <Sparkles size={14} /> Multi-Industry Website Builder
          </span>
          <h1 className="display-title" style={{ maxWidth: 940, margin: '0 auto' }}>
            Build &amp; publish your business website
          </h1>
          <p className="wx-hero-sub">
            Add your business details once, preview templates tailored to your industry, pay securely with Razorpay, and launch instantly on your own custom URL.
          </p>

          <div className="wx-hero-actions" style={{ marginBottom: 0 }}>
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
              {isAuthenticated ? 'Open Dashboard' : 'Get Started'}
              <ArrowRight size={17} />
            </Link>
            <Link to={isAuthenticated ? '/templates' : '/login'} className="btn btn-dark btn-lg">
              {isAuthenticated ? 'Browse Templates' : 'Log In'}
            </Link>
          </div>

        </div>
      </section>

      <section className="wx-section" style={{ background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)', borderBottom: '1px solid #e8e6e6' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 44px' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '6px 16px',
                borderRadius: 50,
                background: '#edf3fe',
                color: '#101585',
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: 16,
              }}
            >
              How It Works
            </span>
            <h2 className="section-heading" style={{ marginBottom: 12 }}>
              From sign-up to live custom URL in six steps
            </h2>
            <p style={{ margin: 0, color: '#4b5563', fontSize: 16, lineHeight: 1.55 }}>
              Every step saves cleanly and keeps draft websites private until published.
            </p>
          </div>

          <div className="how-grid-6">
            {[
              {
                num: 'Step 01',
                title: 'Sign up & log in',
                desc: 'Access your private workspace and manage your business website securely.',
                icon: UserCheck,
                to: isAuthenticated ? '/dashboard' : '/register',
              },
              {
                num: 'Step 02',
                title: 'Business details',
                desc: 'Upload logo, leadership photo, gallery, and free Google Map location.',
                icon: PenTool,
                to: isAuthenticated ? '/business-form' : '/register',
              },
              {
                num: 'Step 03',
                title: 'Industry templates',
                desc: 'Preview Basic, Standard, Professional, and Premium designs live.',
                icon: LayoutGrid,
                to: isAuthenticated ? '/templates' : '/register',
              },
              {
                num: 'Step 04',
                title: 'Razorpay checkout',
                desc: 'Complete secure payment using UPI, card, netbanking, or wallet.',
                icon: CreditCard,
                to: isAuthenticated ? '/templates' : '/register',
              },
              {
                num: 'Step 05',
                title: 'Unique live URL',
                desc: 'Instant collision-free public website link at /site/:slug.',
                icon: Globe,
                to: isAuthenticated ? '/dashboard' : '/register',
              },
              {
                num: 'Step 06',
                title: 'Edit anytime',
                desc: 'Save updates from your dashboard and see them live right away.',
                icon: Sparkles,
                to: isAuthenticated ? '/business-form' : '/register',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.num} to={item.to} className="how-step-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="how-step-icon">
                      <Icon size={18} />
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                        color: '#6b7280',
                        fontWeight: 500,
                      }}
                    >
                      {item.num}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 17, color: '#0f172a', marginTop: 6 }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 14, color: '#4b5563', lineHeight: 1.55 }}>
                    {item.desc}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {industries.length > 0 && (
        <section className="wx-section">
          <div className="container">
            <div className="wx-split" style={{ marginBottom: 40, alignItems: 'flex-end' }}>
              <div>
                <h2 className="section-heading">Designed for every industry</h2>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 17, color: '#4b5563', lineHeight: 1.55 }}>
                  Choose your industry once in your business form and watch typography, colors, icons, and hero visuals adapt seamlessly.
                </p>
              </div>
            </div>

            <div className="wx-grid-4">
              {industries.map((ind) => (
                <Link
                  key={ind.industry_key}
                  to={isAuthenticated ? '/business-form' : '/register'}
                  className="card card-hover"
                  style={{ overflow: 'hidden', padding: 12 }}
                >
                  <div
                    style={{
                      height: 160,
                      borderRadius: '8.9px',
                      overflow: 'hidden',
                      position: 'relative',
                      marginBottom: 14,
                    }}
                  >
                    <img
                      src={ind.banner_image_url}
                      alt={ind.industry_label}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: `linear-gradient(180deg, transparent 25%, ${ind.secondary_color}bb 100%)`,
                        display: 'flex',
                        alignItems: 'flex-end',
                        padding: 14,
                        color: '#ffffff',
                      }}
                    >
                      <DynamicIcon name={ind.icons?.primary} size={22} />
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0 4px 6px',
                      fontSize: 16,
                      fontWeight: 500,
                      color: '#000000',
                    }}
                  >
                    <span>{ind.industry_label}</span>
                    <ArrowRight size={16} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="wx-section wx-section-lavender">
        <div className="container wx-split">
          <div>
            <h2 className="section-heading" style={{ color: '#101585', marginBottom: 16 }}>
              Everything you need to launch and grow.
            </h2>
            <p style={{ margin: 0, color: '#1c1d21', fontSize: 17, lineHeight: 1.6 }}>
              Publish a fast, mobile-ready business website complete with interactive maps, testimonials, galleries, and instant editing.
            </p>
            <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to={isAuthenticated ? '/business-form' : '/register'} className="btn btn-dark">
                Build your profile
              </Link>
              <Link to={isAuthenticated ? '/templates' : '/login'} className="btn btn-secondary">
                Preview plans
              </Link>
            </div>
          </div>

          <div className="wx-arrow-list" style={{ marginTop: 0 }}>
            {[
              'Structured business profile with instant image uploads',
              'Dynamic industry colors, typography & iconography',
              'Interactive Google Map location embed',
              'Razorpay checkout for UPI, cards & netbanking',
              'Unique custom URL with real-time live editing',
            ].map((text) => (
              <Link
                key={text}
                to={isAuthenticated ? '/business-form' : '/register'}
                className="wx-arrow-item"
              >
                <span>{text}</span>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {templates.length > 0 && (
        <section className="wx-section">
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 48px' }}>
              <span className="eyebrow" style={{ marginBottom: 16 }}>Pricing</span>
              <h2 className="section-heading" style={{ marginBottom: 12 }}>Choose your plan</h2>
              <p style={{ margin: 0, color: '#4b5563', fontSize: 17 }}>
                One-time payment to publish your custom website. Edit your details anytime from your dashboard.
              </p>
            </div>

            <div className="wx-grid-4">
              {templates.map((tpl) => {
                const isFeatured = tpl.tier_key === 'professional';
                return (
                  <div
                    key={tpl.tier_key}
                    className="card card-pad card-hover"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      background: isFeatured ? '#f1f5f9' : '#ffffff',
                      borderColor: isFeatured ? '#166aea' : undefined,
                      borderWidth: isFeatured ? 2 : 1,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 21, fontWeight: 500 }}>
                        {tpl.tier_name}
                      </h3>
                      <span className={`badge ${isFeatured ? 'badge-brand' : 'badge-slate'}`}>
                        {tpl.badge}
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 36,
                        fontWeight: 400,
                        letterSpacing: '-0.02em',
                        color: '#000000',
                        margin: '18px 0 8px',
                      }}
                    >
                      {formatINR(tpl.price)}
                    </div>
                    <p style={{ fontSize: 14, color: '#4b5563', margin: '0 0 20px', lineHeight: 1.55 }}>
                      {tpl.description}
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                      {tpl.included_features.map((f) => (
                        <li key={f} style={{ display: 'flex', gap: 8, fontSize: 13.5, color: '#1c1d21' }}>
                          <Check size={15} color="#101585" style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={isAuthenticated ? '/templates' : '/register'}
                      className={`btn ${isFeatured ? 'btn-primary' : 'btn-dark'}`}
                      style={{ width: '100%' }}
                    >
                      Get Started
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="wx-section wx-section-lime" style={{ padding: '64px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
          <div style={{ maxWidth: 620 }}>
            <h2 className="section-heading" style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.6rem)' }}>
              Ready to put your business online?
            </h2>
            <p style={{ margin: '10px 0 0', fontSize: 17, color: '#1c1d21' }}>
              Create your account, add your details, and publish your custom URL today.
            </p>
          </div>
          <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-dark btn-lg">
            {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="wx-footer">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 32, paddingBottom: 40, borderBottom: '1px solid #27272a' }}>
            <div style={{ maxWidth: 360 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 20, color: '#ffffff', marginBottom: 10 }}>
                <span className="brand-icon" style={{ background: '#dff994', color: '#000000' }}>
                  <Layers size={15} />
                </span>
                Sitehub
              </div>
              <p className="wx-footer-muted" style={{ margin: 0, lineHeight: 1.6 }}>
                Multi-industry business website builder with dynamic theming, Razorpay checkout, and instant custom URL publishing.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <strong style={{ fontSize: 13, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#e4e4e7' }}>Platform</strong>
                <Link to="/register" className="wx-footer-muted">Create Account</Link>
                <Link to="/login" className="wx-footer-muted">Log In</Link>
                <Link to="/dashboard" className="wx-footer-muted">Dashboard</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <strong style={{ fontSize: 13, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#e4e4e7' }}>Builder</strong>
                <Link to="/business-form" className="wx-footer-muted">Business Form</Link>
                <Link to="/templates" className="wx-footer-muted">Templates &amp; Plans</Link>
              </div>
            </div>
          </div>
          <div style={{ paddingTop: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span className="wx-footer-muted" style={{ fontSize: 13 }}>
              © {new Date().getFullYear()} Sitehub. All rights reserved.
            </span>
            <span className="wx-footer-muted" style={{ fontSize: 12, fontFamily: 'var(--font-mono)' }}>
              React · Express · MongoDB · Razorpay
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
