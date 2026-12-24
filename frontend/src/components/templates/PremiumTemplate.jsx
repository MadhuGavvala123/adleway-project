import React from 'react';
import { ArrowRight, Mail, Phone, Sparkles, Star } from 'lucide-react';
import { DynamicIcon } from '../../utils/industryIcons';
import {
  SiteNavbar,
  HighlightsBar,
  AboutSection,
  ServicesSection,
  FounderSection,
  StatsSection,
  PortfolioSection,
  GallerySection,
  ReviewsSection,
  LocationMapSection,
  ContactFooter,
} from './SiteBlocks';

export default function PremiumTemplate({ site, theme }) {
  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Portfolio', href: '#portfolio' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Location', href: '#location' },
  ];

  const stats = site.stats || {};
  const cardRadius = theme.card_radius || theme.tier_styles?.premium?.card_radius || '22px';
  const heroLayout = theme.hero_layout || 'split';
  const secondaryPhoto =
    theme.secondary_banner_url ||
    theme.gallery_images?.[0]?.url ||
    theme.banner_image_url;

  return (
    <div style={{ fontFamily: theme.body_font, color: theme.text_color, background: '#fff' }}>

      <div
        style={{
          background: '#090d16',
          color: 'rgba(255,255,255,0.88)',
          fontSize: '0.8rem',
          padding: '8px 24px',
        }}
      >
        <div
          className="site-inner"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
            <Sparkles size={13} color={theme.accent_color} />
            {theme.labels?.hero_badge || theme.industry_label}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            {site.contact?.phone && (
              <a href={`tel:${site.contact.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Phone size={12} /> {site.contact.phone}
              </a>
            )}
            {site.contact?.email && (
              <a href={`mailto:${site.contact.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Mail size={12} /> {site.contact.email}
              </a>
            )}
          </div>
        </div>
      </div>

      <SiteNavbar site={site} theme={theme} navItems={navItems} variant="dark" />

      <section
        style={{
          position: 'relative',
          padding: heroLayout === 'full-bleed' ? '104px 24px' : '92px 24px 96px',
          background: theme.hero_gradient || theme.primary_color,
          color: '#fff',
          overflow: 'hidden',
        }}
      >
        <img
          src={theme.banner_image_url}
          alt={theme.industry_label}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: heroLayout === 'full-bleed' ? 0.34 : 0.24,
          }}
        />
        {heroLayout === 'centered' ? (
          <div className="site-inner animate-float-up" style={{ position: 'relative', maxWidth: 860, textAlign: 'center' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.28)',
                fontSize: '0.76rem',
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: 20,
              }}
            >
              <DynamicIcon name={theme.icons?.primary} size={14} />
              Flagship • {theme.industry_label}
            </span>
            <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2.5rem, 5.2vw, 3.9rem)', lineHeight: 1.06, letterSpacing: '-0.02em', margin: '0 0 18px' }}>
              {site.company_name}
            </h1>
            <p style={{ fontSize: '1.18rem', color: 'rgba(255,255,255,0.9)', margin: '0 auto 30px', lineHeight: 1.65, maxWidth: 620 }}>
              {site.tagline}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 34 }}>
              <a href="#contact" style={{ background: theme.accent_color, color: '#fff', padding: '14px 28px', borderRadius: 14, fontWeight: 800, boxShadow: '0 10px 28px rgba(0,0,0,0.28)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Phone size={17} />
                {theme.labels?.cta_primary || 'Get Started'}
              </a>
              <a href="#gallery" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.34)', color: '#fff', padding: '14px 24px', borderRadius: 14, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {theme.labels?.cta_secondary || 'Explore Services'}
                <ArrowRight size={17} />
              </a>
            </div>
            <div style={{ borderRadius: cardRadius, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.24)', boxShadow: '0 24px 56px rgba(0,0,0,0.32)' }}>
              <img src={theme.banner_image_url} alt={site.company_name} style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
            </div>
          </div>
        ) : heroLayout === 'full-bleed' ? (
          <div className="site-inner animate-float-up" style={{ position: 'relative', maxWidth: 720 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.16)',
                border: '1px solid rgba(255,255,255,0.3)',
                fontSize: '0.76rem',
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: 22,
              }}
            >
              <DynamicIcon name={theme.icons?.primary} size={14} />
              Flagship • {theme.industry_label}
            </span>
            <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2.6rem, 5.4vw, 4.1rem)', lineHeight: 1.05, letterSpacing: '-0.02em', margin: '0 0 18px' }}>
              {site.company_name}
            </h1>
            <p style={{ fontSize: '1.22rem', color: 'rgba(255,255,255,0.92)', margin: '0 0 32px', lineHeight: 1.65 }}>
              {site.tagline}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <a href="#contact" style={{ background: theme.accent_color, color: '#fff', padding: '14px 28px', borderRadius: 14, fontWeight: 800, boxShadow: '0 10px 28px rgba(0,0,0,0.28)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Phone size={17} />
                {theme.labels?.cta_primary || 'Get Started'}
              </a>
              <a href="#gallery" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.34)', color: '#fff', padding: '14px 24px', borderRadius: 14, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {theme.labels?.cta_secondary || 'Explore Services'}
                <ArrowRight size={17} />
              </a>
            </div>
          </div>
        ) : (
        <div className="site-inner site-grid-2 animate-float-up" style={{ position: 'relative', alignItems: 'center', gap: 48 }}>
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.28)',
                fontSize: '0.76rem',
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: 22,
              }}
            >
              <DynamicIcon name={theme.icons?.primary} size={14} />
              Flagship • {theme.industry_label}
            </span>
            <h1
              style={{
                fontFamily: theme.heading_font,
                fontSize: 'clamp(2.5rem, 5.2vw, 3.9rem)',
                lineHeight: 1.06,
                letterSpacing: '-0.02em',
                margin: '0 0 18px',
              }}
            >
              {site.company_name}
            </h1>
            <p style={{ fontSize: '1.18rem', color: 'rgba(255,255,255,0.9)', margin: '0 0 32px', lineHeight: 1.65, maxWidth: 540 }}>
              {site.tagline}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <a
                href="#contact"
                style={{
                  background: theme.accent_color,
                  color: '#fff',
                  padding: '14px 28px',
                  borderRadius: 14,
                  fontWeight: 800,
                  boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Phone size={17} />
                {theme.labels?.cta_primary || 'Get Started'}
              </a>
              <a
                href="#gallery"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.34)',
                  color: '#fff',
                  padding: '14px 24px',
                  borderRadius: 14,
                  fontWeight: 700,
                  backdropFilter: 'blur(8px)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                {theme.labels?.cta_secondary || 'Explore Services'}
                <ArrowRight size={17} />
              </a>
            </div>
          </div>

          <div
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.24)',
              borderRadius: cardRadius,
              padding: 18,
              backdropFilter: 'blur(16px)',
              boxShadow: '0 28px 64px rgba(0,0,0,0.32)',
            }}
          >
            <div className="site-collage-grid" style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 10, marginBottom: 14 }}>
              <img
                src={theme.banner_image_url}
                alt={site.company_name}
                style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 16 }}
              />
              <img
                src={secondaryPhoto}
                alt={`${theme.industry_label} highlight`}
                style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 16 }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ background: 'rgba(9,13,22,0.45)', borderRadius: 14, padding: 14 }}>
                <div style={{ fontFamily: theme.heading_font, fontSize: '1.6rem', fontWeight: 800, color: theme.accent_color }}>
                  {Number(stats.projects_completed || 0).toLocaleString('en-IN')}+
                </div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.84)' }}>
                  {theme.labels?.stat_projects_label || 'Projects Completed'}
                </div>
              </div>
              <div style={{ background: 'rgba(9,13,22,0.45)', borderRadius: 14, padding: 14 }}>
                <div style={{ fontFamily: theme.heading_font, fontSize: '1.6rem', fontWeight: 800, color: theme.accent_color }}>
                  {Number(stats.clients_served || 0).toLocaleString('en-IN')}+
                </div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.84)' }}>
                  {theme.labels?.stat_clients_label || 'Clients Served'}
                </div>
              </div>
            </div>
            {Array.isArray(site.reviews) && site.reviews.length > 0 && (
              <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
                <span style={{ display: 'inline-flex', gap: 2 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={13} fill={theme.accent_color} color={theme.accent_color} />
                  ))}
                </span>
                <span>Trusted across {site.reviews.length}+ featured client reviews</span>
              </div>
            )}
          </div>
        </div>
        )}
      </section>

      <HighlightsBar theme={theme} dark />
      <StatsSection site={site} theme={theme} dark />
      <AboutSection site={site} theme={theme} variant="collage" />
      <ServicesSection site={site} theme={theme} cardRadius={cardRadius} variant="numbered" />
      <PortfolioSection site={site} theme={theme} variant="magazine" />
      <GallerySection site={site} theme={theme} variant="mosaic" />
      <FounderSection site={site} theme={theme} dark />
      <ReviewsSection site={site} theme={theme} dark />
      <LocationMapSection site={site} theme={theme} />

      <section
        style={{
          background: theme.hero_gradient || theme.primary_color,
          color: '#fff',
          padding: '62px 24px',
          textAlign: 'center',
        }}
      >
        <div className="site-inner" style={{ maxWidth: 680 }}>
          <h2 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(1.75rem, 3.3vw, 2.4rem)', margin: '0 0 12px' }}>
            Ready to connect with {site.company_name}?
          </h2>
          <p style={{ margin: '0 0 28px', color: 'rgba(255,255,255,0.88)', fontSize: '1.04rem' }}>
            Reach our team directly for dedicated {theme.industry_label.toLowerCase()} excellence.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            {site.contact?.phone && (
              <a
                href={`tel:${site.contact.phone}`}
                style={{
                  background: '#fff',
                  color: theme.primary_color,
                  padding: '13px 26px',
                  borderRadius: 999,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Phone size={16} /> Call {site.contact.phone}
              </a>
            )}
            {site.contact?.email && (
              <a
                href={`mailto:${site.contact.email}`}
                style={{
                  background: theme.accent_color,
                  color: '#fff',
                  padding: '13px 26px',
                  borderRadius: 999,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Mail size={16} /> Send an Email
              </a>
            )}
          </div>
        </div>
      </section>

      <ContactFooter site={site} theme={theme} />
    </div>
  );
}
