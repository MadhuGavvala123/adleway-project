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
  ShieldCheck,
  Zap,
  Palette,
} from 'lucide-react';
import { getIndustries, getTemplates } from '../api/themes/themesApi';
import { DynamicIcon } from '../utils/industryIcons';
import { formatINR } from '../utils/media';
import { useAuth } from '../context/AuthContext';
import heroShowcaseImg from '../assets/buildit-hero.jpg';

const INDUSTRY_BLURBS = {
  hospital: 'Patient-first layouts with department showcases, doctor profiles, and map directions.',
  'it-software': 'Sharp engineering aesthetics built for case studies, SaaS metrics, and client trust.',
  'real-estate': 'Architectural visual storytelling tailored for properties, projects, and inquiries.',
  restaurant: 'Warm, appetizing presentation featuring signature dishes, ambience galleries, and reservations.',
  education: 'Inspiring academic layouts highlighting courses, faculty mentors, student success, and admissions.',
  salon: 'Serene beauty & wellness presentation crafted for treatments, lookbooks, bridal styling, and bookings.',
};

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
    <div className="lp-root">
      <section className="lp-hero">
        <div className="lp-hero-grid-bg" aria-hidden="true" />
        <div className="lp-container lp-hero-split">
          <div className="lp-hero-copy">
            <span className="lp-pill-badge">
              <Sparkles size={13} />
              Multi-Industry Website Builder
            </span>
            <h1 className="lp-hero-title">
              Build &amp; publish your
              <br />
              <span className="lp-hero-accent">business website</span>
            </h1>
            <p className="lp-hero-sub">
              Add your business details once, customize industry-tailored templates with live previews, pay securely with Razorpay, and go live instantly on your own unique URL.
            </p>

            <div className="lp-hero-cta">
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary btn-lg lp-btn-glow">
                {isAuthenticated ? 'Open Workspace' : 'Start building free'}
                <ArrowRight size={17} />
              </Link>
              <Link to={isAuthenticated ? '/templates' : '/login'} className="btn btn-secondary btn-lg">
                {isAuthenticated ? 'Browse Templates' : 'Log in'}
              </Link>
            </div>

            <div className="lp-trust-strip">
              <span className="lp-trust-item">
                <Palette size={14} /> Custom colors &amp; layouts
              </span>
              <span className="lp-trust-divider" />
              <span className="lp-trust-item">
                <ShieldCheck size={14} /> Razorpay checkout
              </span>
              <span className="lp-trust-divider" />
              <span className="lp-trust-item">
                <Globe size={14} /> Unique URL per plan
              </span>
              <span className="lp-trust-divider" />
              <span className="lp-trust-item">
                <Zap size={14} /> Instant live editing
              </span>
            </div>
          </div>

          <div className="lp-hero-visual">
            <div className="lp-hero-glow" aria-hidden="true" />
            <div className="lp-hero-img-frame">
              <img
                src={heroShowcaseImg}
                alt="Buildit multi-industry website builder displayed across laptop and smartphone"
                className="lp-hero-img"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="lp-section lp-section-white">
        <div className="lp-container">
          <div className="lp-section-head lp-center">
            <span className="eyebrow" style={{ marginBottom: 14 }}>How It Works</span>
            <h2 className="section-heading">From sign-up to live URL in six clear steps</h2>
            <p className="lp-section-lead">
              A calm, guided workflow where every change previews live and drafts stay private until published.
            </p>
          </div>

          <div className="how-grid-6">
            {[
              {
                num: '01',
                title: 'Sign up & log in',
                desc: 'Access your private workspace and manage multiple business websites securely.',
                icon: UserCheck,
                action: isAuthenticated ? 'Open workspace' : 'Create account',
                bg: '#edf3fa',
                color: '#2563eb',
                to: isAuthenticated ? '/dashboard' : '/register',
              },
              {
                num: '02',
                title: 'Business details',
                desc: 'Upload logo, leadership photo, gallery, and free Google Map location beside a live preview.',
                icon: PenTool,
                action: 'Fill details',
                bg: '#e6f4f1',
                color: '#0f766e',
                to: isAuthenticated ? '/business-form' : '/register',
              },
              {
                num: '03',
                title: 'Customize templates',
                desc: 'Pick colors, hero layout, corners, and typography before choosing your plan.',
                icon: LayoutGrid,
                action: 'Explore styles',
                bg: '#f0edff',
                color: '#4f46e5',
                to: isAuthenticated ? '/templates' : '/register',
              },
              {
                num: '04',
                title: 'Razorpay checkout',
                desc: 'Complete secure payment using UPI, card, netbanking, or wallet.',
                icon: CreditCard,
                action: 'View plans',
                bg: '#fef4e6',
                color: '#b45309',
                to: isAuthenticated ? '/templates' : '/register',
              },
              {
                num: '05',
                title: 'Unique live URL',
                desc: 'Instant collision-free public website link at /site/:slug for every plan purchased.',
                icon: Globe,
                action: 'See live links',
                bg: '#e6f4ec',
                color: '#15803d',
                to: isAuthenticated ? '/dashboard' : '/register',
              },
              {
                num: '06',
                title: 'Edit anytime',
                desc: 'Update any live site independently without overwriting your other businesses.',
                icon: Sparkles,
                action: 'Edit website',
                bg: '#fceef3',
                color: '#be185d',
                to: isAuthenticated ? '/business-form' : '/register',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.num}
                  to={item.to}
                  className="lp-step-card"
                  style={{ '--step-accent': item.color, '--step-bg': item.bg }}
                >
                  <div className="lp-step-top">
                    <span className="lp-step-icon">
                      <Icon size={19} />
                    </span>
                    <span className="lp-step-watermark">{item.num}</span>
                  </div>
                  <div className="lp-step-title">{item.title}</div>
                  <div className="lp-step-desc">{item.desc}</div>
                  <span className="lp-step-action">
                    {item.action} <ArrowRight size={14} className="lp-step-arrow" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {industries.length > 0 && (
        <section className="lp-section lp-section-soft">
          <div className="lp-container">
            <div className="lp-split-head">
              <div>
                <span className="eyebrow" style={{ marginBottom: 14 }}>Industries</span>
                <h2 className="section-heading">Designed for your industry</h2>
              </div>
              <p className="lp-section-lead" style={{ margin: 0, maxWidth: 460 }}>
                Choose your industry once in your details form and watch form labels, photography, colors, and typography adapt seamlessly.
              </p>
            </div>

            <div className="lp-industry-grid">
              {industries.map((ind) => (
                <Link
                  key={ind.industry_key}
                  to={isAuthenticated ? '/business-form' : '/register'}
                  className="lp-industry-card"
                >
                  <div className="lp-industry-media">
                    <img
                      src={ind.banner_image_url}
                      alt={ind.industry_label}
                      className="lp-industry-img"
                    />
                    <div
                      className="lp-industry-overlay"
                      style={{
                        background: `linear-gradient(180deg, rgba(15,23,42,0.08) 0%, rgba(15,23,42,0.38) 52%, ${ind.secondary_color}ee 100%)`,
                      }}
                    />
                    <div className="lp-industry-top-row">
                      <span className="lp-industry-icon-glass">
                        <DynamicIcon name={ind.icons?.primary} size={18} />
                      </span>
                      <div className="lp-swatch-row">
                        {[ind.primary_color, ind.accent_color, ind.surface_color].filter(Boolean).map((hex) => (
                          <span
                            key={hex}
                            className="lp-swatch-dot"
                            style={{ background: hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="lp-industry-content">
                      <h3 className="lp-industry-name">{ind.industry_label}</h3>
                      <p className="lp-industry-blurb">
                        {INDUSTRY_BLURBS[ind.industry_key] || ind.tagline || 'Professionally styled industry templates ready to launch.'}
                      </p>
                      <span className="lp-industry-cta">
                        Explore theme <ArrowRight size={15} className="lp-industry-arrow" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="lp-section lp-section-white">
        <div className="lp-container wx-split">
          <div>
            <span className="eyebrow" style={{ marginBottom: 14 }}>Built for speed</span>
            <h2 className="section-heading" style={{ marginBottom: 14 }}>
              Everything you need to launch and manage cleanly.
            </h2>
            <p className="lp-section-lead" style={{ textAlign: 'left', margin: 0 }}>
              Every paid plan gives you an independent live URL, instant edits beside a real-time preview, and full control over your brand style.
            </p>
            <div style={{ marginTop: 28, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to={isAuthenticated ? '/business-form' : '/register'} className="btn btn-primary btn-lg">
                Build your profile
              </Link>
              <Link to={isAuthenticated ? '/templates' : '/login'} className="btn btn-secondary btn-lg">
                Preview plans
              </Link>
            </div>
          </div>

          <div className="wx-arrow-list" style={{ marginTop: 0 }}>
            {[
              'Structured profile editor with phone & desktop live preview',
              'Custom colors, hero layout, corners, and font controls',
              'Interactive Google Map location embed',
              'Razorpay checkout for UPI, cards & netbanking',
              'Independent live URL for every purchased business plan',
            ].map((text) => (
              <Link
                key={text}
                to={isAuthenticated ? '/business-form' : '/register'}
                className="wx-arrow-item"
              >
                <span>{text}</span>
                <ArrowRight size={17} color="#5f6672" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {templates.length > 0 && (
        <section className="lp-section lp-section-soft">
          <div className="lp-container">
            <div className="lp-section-head lp-center">
              <span className="eyebrow" style={{ marginBottom: 14 }}>Pricing</span>
              <h2 className="section-heading">Simple one-time plans</h2>
              <p className="lp-section-lead">
                Pay once to publish your custom live website. Edit details and styles anytime from your workspace.
              </p>
            </div>

            <div className="wx-grid-4">
              {templates.map((tpl) => {
                const isFeatured = tpl.tier_key === 'professional';
                return (
                  <div
                    key={tpl.tier_key}
                    className={`lp-price-card ${isFeatured ? 'is-featured' : ''}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 19, fontWeight: 700 }}>
                        {tpl.tier_name}
                      </h3>
                      <span className={`badge ${isFeatured ? 'badge-brand' : 'badge-slate'}`}>
                        {tpl.badge}
                      </span>
                    </div>
                    <div className="lp-price-value">
                      {formatINR(tpl.price).replace('/-', '')}
                      <span className="lp-price-once">one-time</span>
                    </div>
                    <p style={{ fontSize: 13.5, color: '#5f6672', margin: '0 0 18px', lineHeight: 1.55 }}>
                      {tpl.description}
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 22px', display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                      {tpl.included_features.map((f) => (
                        <li key={f} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#374151' }}>
                          <Check size={14} color="#3b76b0" style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={isAuthenticated ? '/templates' : '/register'}
                      className={`btn ${isFeatured ? 'btn-primary' : 'btn-secondary'}`}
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

      <section className="lp-cta-band">
        <div className="lp-container lp-cta-inner">
          <div style={{ maxWidth: 620 }}>
            <h2 className="section-heading" style={{ color: '#ffffff', fontSize: 'clamp(1.85rem, 3.2vw, 2.55rem)' }}>
              Ready to put your business online?
            </h2>
            <p style={{ margin: '10px 0 0', fontSize: 16, color: '#cbd5e1' }}>
              Create your account, customize your site, and publish your unique URL today.
            </p>
          </div>
          <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary btn-lg lp-btn-glow">
            {isAuthenticated ? 'Go to Website' : 'Create Free Account'}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="wx-footer">
        <div className="lp-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 32, paddingBottom: 36, borderBottom: '1px solid #262a33' }}>
            <div style={{ maxWidth: 360 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: '#ffffff', marginBottom: 10 }}>
                <span className="brand-icon">
                  <Layers size={15} />
                </span>
                Buildit
              </div>
              <p className="wx-footer-muted" style={{ margin: 0, lineHeight: 1.6 }}>
                Multi-industry business website builder with live previews, custom styling, Razorpay checkout, and unique custom URL publishing.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <strong style={{ fontSize: 12, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#e5e7eb' }}>Platform</strong>
                <Link to="/register" className="wx-footer-muted">Create Account</Link>
                <Link to="/login" className="wx-footer-muted">Log In</Link>
                <Link to="/dashboard" className="wx-footer-muted">Website</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <strong style={{ fontSize: 12, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#e5e7eb' }}>Builder</strong>
                <Link to="/business-form" className="wx-footer-muted">Details</Link>
                <Link to="/templates" className="wx-footer-muted">Templates</Link>
              </div>
            </div>
          </div>
          <div style={{ paddingTop: 22, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span className="wx-footer-muted" style={{ fontSize: 12.5 }}>
              © {new Date().getFullYear()} Buildit. All rights reserved.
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
