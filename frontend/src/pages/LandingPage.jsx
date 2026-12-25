import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Layers,
  Sparkles,
  ChevronDown,
  MessageCircle,
  Send,
  CheckCircle2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getIndustries, getTemplates } from '../api/themes/themesApi';
import { DynamicIcon } from '../utils/industryIcons';
import { formatINR } from '../utils/media';
import { useAuth } from '../context/AuthContext';

const INDUSTRY_BLURBS = {
  hospital: 'Patient-first layouts with department showcases, doctor profiles, and map directions.',
  'it-software': 'Sharp engineering aesthetics built for case studies, SaaS metrics, and client trust.',
  'real-estate': 'Architectural visual storytelling tailored for properties, projects, and inquiries.',
  restaurant: 'Warm, appetizing presentation featuring signature dishes, ambience galleries, and reservations.',
  education: 'Inspiring academic layouts highlighting courses, faculty mentors, student success, and admissions.',
  salon: 'Serene beauty & wellness presentation crafted for treatments, lookbooks, bridal styling, and bookings.',
};

const INDUSTRY_MOCKUPS = {
  education: {
    siteName: 'BrightPath',
    slug: 'brightpath-academy',
    nav: ['Courses', 'Faculty', 'Campus'],
    cta: 'Apply',
    headline: 'Learn Today, Lead Tomorrow',
    sub: 'Hands-on mentorship & career-ready programs',
    metrics: [
      { v: '120+', l: 'Courses' },
      { v: '8,500+', l: 'Alumni' },
      { v: '4.9★', l: 'Rating' },
    ],
  },
  hospital: {
    siteName: 'ApexCare',
    slug: 'apex-heart-care',
    nav: ['Departments', 'Doctors', 'Visit'],
    cta: 'Book',
    headline: 'Compassionate Heart Care',
    sub: '24/7 specialists & precision diagnostics',
    metrics: [
      { v: '24/7', l: 'Emergency' },
      { v: '160+', l: 'Doctors' },
      { v: '32k+', l: 'Patients' },
    ],
  },
  'it-software': {
    siteName: 'NovaStack',
    slug: 'novastack-tech',
    nav: ['Solutions', 'Work', 'Team'],
    cta: 'Demo',
    headline: 'Build Faster with Cloud AI',
    sub: 'Enterprise web platforms & scalable APIs',
    metrics: [
      { v: '99.9%', l: 'Uptime' },
      { v: '140+', l: 'Launches' },
      { v: '65+', l: 'Clients' },
    ],
  },
  'real-estate': {
    siteName: 'Crestline',
    slug: 'crestline-estates',
    nav: ['Villas', 'Projects', 'Tours'],
    cta: 'Visit',
    headline: 'Curated Modern Living',
    sub: 'Signature homes & RERA-verified estates',
    metrics: [
      { v: '48+', l: 'Projects' },
      { v: '2,400+', l: 'Families' },
      { v: '15 Yrs', l: 'Legacy' },
    ],
  },
  restaurant: {
    siteName: 'Mehfil',
    slug: 'mehfil-bistro',
    nav: ['Menu', 'Chef', 'Events'],
    cta: 'Reserve',
    headline: 'Flavors Crafted Fresh',
    sub: 'Wood-fired classics & warm dining ambience',
    metrics: [
      { v: '85+', l: 'Dishes' },
      { v: '4.9★', l: 'Reviews' },
      { v: '18k+', l: 'Guests' },
    ],
  },
  salon: {
    siteName: 'Velvet Glow',
    slug: 'velvet-glow-studio',
    nav: ['Services', 'Lookbook', 'Spa'],
    cta: 'Book',
    headline: 'Luxury Hair & Skin Care',
    sub: 'Botanical treatments & bespoke bridal styling',
    metrics: [
      { v: '40+', l: 'Rituals' },
      { v: '6,200+', l: 'Clients' },
      { v: '10 Yrs', l: 'Craft' },
    ],
  },
};

const LANDING_FAQS = [
  {
    q: 'Do I get a unique live URL for every plan I buy?',
    a: 'Yes. Every verified purchase creates its own independent /site/:slug link with its own business details, industry theme, and custom style — so updating one site never overwrites another.',
  },
  {
    q: 'Can I edit my website details and colors after publishing?',
    a: 'Anytime. Open your Website workspace, click Edit on any live site, update text, images, colors, layout, or fonts beside a live preview, and save to update the live URL immediately.',
  },
  {
    q: 'Which payment methods are supported at checkout?',
    a: 'Buildit uses secure Razorpay checkout supporting UPI, credit and debit cards, netbanking across major Indian banks, and popular wallets with instant payment receipts.',
  },
  {
    q: 'Can I manage websites for different industries under one account?',
    a: 'Yes. Under a single account you can build and manage separate live sites across Hospital, IT & Software, Real Estate, Restaurant, Education & Training, and Salon & Wellness.',
  },
  {
    q: 'Are my draft websites visible before I complete payment?',
    a: 'No. Draft profiles stay completely private inside your workspace until checkout succeeds, and every uploaded logo, photo, and gallery image saves securely for your published site.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [industries, setIndustries] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  const [queryForm, setQueryForm] = useState({ name: '', email: '', message: '' });
  const [querySubmitted, setQuerySubmitted] = useState(false);
  const [queryError, setQueryError] = useState('');
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const videoRef = useRef(null);
  const userPausedRef = useRef(false);
  const userMutedRef = useRef(false);

  const handleToggleVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      userPausedRef.current = false;
      el.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      el.pause();
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    userMutedRef.current = nextMuted;
    setIsVideoMuted(nextMuted);
    if (!nextMuted && el.paused) {
      userPausedRef.current = false;
      el.play().catch(() => {});
    }
  };

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    let isVisible = false;

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', unlockSound);
      window.removeEventListener('keydown', unlockSound);
    };

    const unlockSound = (e) => {
      if (e?.target?.closest?.('.lp-how-video-controls')) {
        removeUnlockListeners();
        return;
      }
      if (!userMutedRef.current) {
        el.muted = false;
        setIsVideoMuted(false);
      }
      if (isVisible && el.paused && !userPausedRef.current) {
        el.play().catch(() => {});
      }
      removeUnlockListeners();
    };

    const startPlayback = () => {
      if (userPausedRef.current) return;
      el.muted = userMutedRef.current;
      const playPromise = el.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsVideoMuted(el.muted);
          })
          .catch(() => {
            el.muted = true;
            setIsVideoMuted(true);
            el.play().catch(() => {});
            window.addEventListener('pointerdown', unlockSound);
            window.addEventListener('keydown', unlockSound);
          });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (entry.isIntersecting) {
            startPlayback();
          } else {
            el.pause();
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      removeUnlockListeners();
    };
  }, []);

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    setQueryError('');
    if (!queryForm.name.trim() || !queryForm.email.trim() || !queryForm.message.trim()) {
      setQueryError('Please fill in your name, email, and question.');
      return;
    }
    setQuerySubmitted(true);
    setQueryForm({ name: '', email: '', message: '' });
  };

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
      <section className="lp-hero lp-aurora-hero">
        <div className="aurora-canvas" aria-hidden="true">
          <span className="aurora-orb aurora-orb-1" />
          <span className="aurora-orb aurora-orb-2" />
          <span className="aurora-orb aurora-orb-3" />
          <span className="aurora-orb aurora-orb-4" />
          <span className="aurora-ring aurora-ring-1" />
          <span className="aurora-ring aurora-ring-2" />
          <span className="aurora-ring aurora-ring-3" />
          <span className="aurora-sparkle aurora-sparkle-1" />
          <span className="aurora-sparkle aurora-sparkle-2" />
          <span className="aurora-sparkle aurora-sparkle-3" />
          <span className="aurora-sparkle aurora-sparkle-4" />
          <span className="aurora-sparkle aurora-sparkle-5" />
          <span className="aurora-sparkle aurora-sparkle-6" />
          <span className="aurora-sparkle aurora-sparkle-7" />
          <span className="aurora-sparkle aurora-sparkle-8" />
          <span className="aurora-center-glow" />
        </div>

        <div className="lp-container lp-aurora-center">
          <span className="lp-pill-badge hero-reveal-1">
            <Sparkles size={13} />
            Multi-Industry Website Builder
          </span>

          <div className="hero-title-float">
            <h1 className="lp-hero-title lp-aurora-title hero-reveal-2">
              Build &amp; publish your
              <br />
              <span className="lp-hero-accent lp-gradient-flow">business website</span>
            </h1>
          </div>

          <p className="lp-hero-sub lp-aurora-sub hero-reveal-3">
            Add your business details once, customize industry-tailored templates with live previews, pay securely with Razorpay, and go live instantly on your own unique URL.
          </p>

          <div className="lp-hero-cta lp-aurora-cta hero-reveal-4">
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-lg lp-btn-aurora">
              <span>{isAuthenticated ? 'Open Workspace' : 'Start building free'}</span>
              <ArrowRight size={17} />
            </Link>
            <Link to={isAuthenticated ? '/templates' : '/login'} className="btn btn-lg lp-btn-glass">
              {isAuthenticated ? 'Browse Templates' : 'Log in'}
            </Link>
          </div>

          <div className="lp-trust-strip lp-aurora-trust hero-reveal-5">
            <span className="lp-trust-item">
              <Check size={14} /> Custom colors &amp; layouts
            </span>
            <span className="lp-trust-divider" />
            <span className="lp-trust-item">
              <Check size={14} /> Razorpay checkout
            </span>
            <span className="lp-trust-divider" />
            <span className="lp-trust-item">
              <Check size={14} /> Unique URL per plan
            </span>
            <span className="lp-trust-divider" />
            <span className="lp-trust-item">
              <Check size={14} /> Instant live editing
            </span>
          </div>
        </div>
      </section>

      <section className="lp-section lp-section-white" id="how-it-works">
        <div className="lp-container lp-how-split">
          <div className="lp-how-copy">
            <span className="eyebrow" style={{ marginBottom: 14 }}>How It Works</span>
            <h2 className="section-heading lp-how-title">
              From sign-up to live URL in minutes.
            </h2>
            <p className="lp-how-desc">
              Watch how Buildit takes you from creating an account to launching a customized, live business website. Every detail previews in real time, drafts stay private until you&apos;re ready, and each plan publishes to its own unique link.
            </p>
            <div className="lp-how-actions">
              <Link to={isAuthenticated ? '/business-form' : '/register'} className="btn btn-primary btn-lg">
                {isAuthenticated ? 'Open builder' : 'Start building free'}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="lp-how-video-frame">
            <div className="lp-how-video-chrome">
              <div className="lp-how-video-dots">
                <span style={{ background: '#fb7185' }} />
                <span style={{ background: '#fbbf24' }} />
                <span style={{ background: '#34d399' }} />
              </div>
              <div className="lp-how-video-bar">buildit walkthrough</div>
            </div>
            <div className="lp-how-video-wrap">
              <video
                ref={videoRef}
                className="lp-how-video-el"
                src="/buildit-video.mp4"
                loop
                playsInline
                preload="auto"
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
                onVolumeChange={(e) => setIsVideoMuted(e.currentTarget.muted)}
              >
                Your browser does not support embedded videos.
              </video>
              <div className="lp-how-video-controls">
                <button
                  type="button"
                  className="lp-how-video-toggle"
                  onClick={handleToggleMute}
                  aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                >
                  {isVideoMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  <span>{isVideoMuted ? 'Unmute' : 'Mute'}</span>
                </button>
                <button
                  type="button"
                  className="lp-how-video-toggle"
                  onClick={handleToggleVideo}
                  aria-label={isVideoPlaying ? 'Pause video' : 'Resume video'}
                >
                  {isVideoPlaying ? <Pause size={14} /> : <Play size={14} />}
                  <span>{isVideoPlaying ? 'Pause' : 'Resume'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {industries.length > 0 && (
        <section className="lp-section lp-section-soft" id="industries">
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
              {industries.map((ind) => {
                const mock = INDUSTRY_MOCKUPS[ind.industry_key] || {
                  siteName: ind.industry_label,
                  slug: ind.industry_key,
                  nav: ['About', 'Services', 'Contact'],
                  cta: 'Book',
                  headline: ind.industry_label,
                  sub: 'Professionally styled website ready to launch',
                  metrics: [
                    { v: '50+', l: 'Projects' },
                    { v: '1k+', l: 'Clients' },
                    { v: '4.9★', l: 'Rating' },
                  ],
                };
                return (
                  <Link
                    key={ind.industry_key}
                    to={isAuthenticated ? '/business-form' : '/register'}
                    className="lp-ind-mock-card"
                  >
                    <div className="lp-mock-browser">
                      <div className="lp-mock-chrome">
                        <div className="lp-mock-dots">
                          <span style={{ background: '#fb7185' }} />
                          <span style={{ background: '#fbbf24' }} />
                          <span style={{ background: '#34d399' }} />
                        </div>
                        <div className="lp-mock-url">/site/{mock.slug}</div>
                      </div>

                      <div className="lp-mock-navbar">
                        <div className="lp-mock-brand">
                          <span
                            className="lp-mock-brand-icon"
                            style={{ background: ind.primary_color }}
                          >
                            <DynamicIcon name={ind.icons?.primary} size={10} />
                          </span>
                          <span>{mock.siteName}</span>
                        </div>
                        <div className="lp-mock-navlinks">
                          {mock.nav.map((item) => (
                            <span key={item}>{item}</span>
                          ))}
                        </div>
                        <span
                          className="lp-mock-navcta"
                          style={{ background: ind.primary_color }}
                        >
                          {mock.cta}
                        </span>
                      </div>

                      <div className="lp-mock-hero">
                        <img
                          src={ind.banner_image_url}
                          alt={ind.industry_label}
                          className="lp-mock-hero-img"
                        />
                        <div
                          className="lp-mock-hero-scrim"
                          style={{
                            background: 'linear-gradient(96deg, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.34) 50%, rgba(15,23,42,0.02) 100%)',
                          }}
                        />
                        <div className="lp-mock-hero-copy">
                          <div className="lp-mock-hero-title">{mock.headline}</div>
                          <div className="lp-mock-hero-sub">{mock.sub}</div>
                          <span
                            className="lp-mock-hero-btn"
                            style={{ background: ind.accent_color || ind.primary_color }}
                          >
                            {mock.cta} Now →
                          </span>
                        </div>
                      </div>

                      <div className="lp-mock-stats" style={{ background: ind.surface_color || '#f8fafc' }}>
                        {mock.metrics.map((m) => (
                          <div key={m.l} className="lp-mock-stat-item">
                            <strong style={{ color: ind.primary_color }}>{m.v}</strong>
                            <span>{m.l}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lp-ind-mock-footer">
                      <div className="lp-ind-mock-title-row">
                        <h3 className="lp-ind-mock-name">{ind.industry_label}</h3>
                        <div className="lp-ind-mock-swatches">
                          {[ind.primary_color, ind.accent_color, ind.secondary_color].filter(Boolean).map((hex) => (
                            <span key={hex} style={{ background: hex }} />
                          ))}
                        </div>
                      </div>
                      <p className="lp-ind-mock-blurb">
                        {INDUSTRY_BLURBS[ind.industry_key] || ind.short_description}
                      </p>
                      <span className="lp-ind-mock-link" style={{ color: ind.primary_color }}>
                        Explore theme <ArrowRight size={14} className="lp-industry-arrow" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="lp-section lp-section-white" id="features">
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
        <section className="lp-section lp-section-soft" id="pricing">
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

      <section className="lp-section lp-section-white" id="support">
        <div className="lp-container">
          <div className="lp-support-grid">
            <div className="lp-faq-col">
              <span className="eyebrow" style={{ marginBottom: 12 }}>FAQs</span>
              <h2 className="section-heading" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.3rem)', marginBottom: 8 }}>
                Frequently asked questions
              </h2>
              <p className="lp-section-lead" style={{ textAlign: 'left', margin: '0 0 22px', fontSize: 15 }}>
                Quick answers about live URLs, custom styling, payments, and managing multiple business websites.
              </p>

              <div className="lp-faq-list">
                {LANDING_FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className={`lp-faq-item ${isOpen ? 'open' : ''}`}>
                      <button
                        type="button"
                        className="lp-faq-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <ChevronDown size={17} className="lp-faq-chevron" />
                      </button>
                      {isOpen && (
                        <div className="lp-faq-answer">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lp-chat-card">
              <div className="lp-chat-header">
                <span className="lp-chat-icon">
                  <MessageCircle size={19} />
                </span>
                <div>
                  <h3 className="lp-chat-title">Chat with us</h3>
                  <div className="lp-chat-status">
                    <span className="lp-chat-dot" />
                    Have a query? We&apos;re happy to help.
                  </div>
                </div>
              </div>

              {querySubmitted ? (
                <div className="lp-chat-success">
                  <span className="lp-chat-success-icon">
                    <CheckCircle2 size={24} />
                  </span>
                  <h4>Query received!</h4>
                  <p>
                    Thanks for reaching out to Buildit. Our team will get back to your email shortly.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuerySubmitted(false)}
                  >
                    Send another query
                  </button>
                </div>
              ) : (
                <form className="lp-chat-form" onSubmit={handleQuerySubmit}>
                  <div className="field">
                    <label className="label" htmlFor="query-name">
                      Your name
                    </label>
                    <input
                      id="query-name"
                      type="text"
                      className="input"
                      placeholder="e.g., Ananya Sharma"
                      value={queryForm.name}
                      onChange={(e) => setQueryForm((prev) => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="query-email">
                      Email address
                    </label>
                    <input
                      id="query-email"
                      type="email"
                      className="input"
                      placeholder="you@company.com"
                      value={queryForm.email}
                      onChange={(e) => setQueryForm((prev) => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label className="label" htmlFor="query-message">
                      Your question or query
                    </label>
                    <textarea
                      id="query-message"
                      className="textarea"
                      style={{ minHeight: 108 }}
                      placeholder="Ask about templates, custom domains, plans, or publishing..."
                      value={queryForm.message}
                      onChange={(e) => setQueryForm((prev) => ({ ...prev, message: e.target.value }))}
                    />
                  </div>
                  {queryError && <div className="alert alert-error">{queryError}</div>}
                  <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                    <Send size={15} />
                    Send query
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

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
