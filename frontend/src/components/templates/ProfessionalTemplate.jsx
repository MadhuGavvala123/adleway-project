import React from 'react';
import { ArrowRight, CheckCircle2, Phone } from 'lucide-react';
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

export default function ProfessionalTemplate({ site, theme }) {
  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Portfolio', href: '#portfolio' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Location', href: '#location' },
  ];

  const cardRadius = theme.card_radius || theme.tier_styles?.professional?.card_radius || '16px';
  const heroLayout = theme.hero_layout || 'full-bleed';

  return (
    <div style={{ fontFamily: theme.body_font, color: theme.text_color, background: '#fff' }}>
      <SiteNavbar site={site} theme={theme} navItems={navItems} />

      {heroLayout === 'centered' ? (
        <section
          style={{
            background: `linear-gradient(180deg, ${theme.surface_color} 0%, #ffffff 100%)`,
            padding: '76px 24px',
            textAlign: 'center',
            borderBottom: '1px solid rgba(15,23,42,0.06)',
          }}
        >
          <div className="site-inner" style={{ maxWidth: 820 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, background: `${theme.primary_color}18`, color: theme.primary_color, fontSize: '0.8rem', fontWeight: 700, marginBottom: 16 }}>
              <DynamicIcon name={theme.icons?.primary} size={15} />
              {theme.labels?.hero_badge || theme.industry_label}
            </div>
            <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2.3rem, 4.8vw, 3.6rem)', lineHeight: 1.08, margin: '0 0 16px', color: theme.text_color }}>
              {site.company_name}
            </h1>
            <p style={{ fontSize: '1.14rem', color: theme.muted_color, margin: '0 auto 28px', maxWidth: 620, lineHeight: 1.65 }}>
              {site.tagline}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 30 }}>
              <a href="#contact" style={{ background: theme.primary_color, color: '#fff', padding: '13px 26px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Phone size={16} />
                {theme.labels?.cta_primary || 'Book Consultation'}
              </a>
              <a href="#gallery" style={{ background: '#fff', border: `1px solid ${theme.primary_color}55`, color: theme.primary_color, padding: '13px 22px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {theme.labels?.portfolio_heading || 'View Work'}
                <ArrowRight size={16} />
              </a>
            </div>
            <div style={{ borderRadius: cardRadius, overflow: 'hidden', boxShadow: '0 20px 44px rgba(15,23,42,0.14)', border: '5px solid #fff' }}>
              <img src={theme.banner_image_url} alt={theme.industry_label} style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
            </div>
          </div>
        </section>
      ) : heroLayout === 'split' ? (
        <section
          style={{
            background: `linear-gradient(135deg, ${theme.surface_color} 0%, #ffffff 70%)`,
            padding: '72px 24px',
            borderBottom: '1px solid rgba(15,23,42,0.06)',
          }}
        >
          <div className="site-inner site-grid-2" style={{ alignItems: 'center', gap: 44 }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, background: `${theme.primary_color}18`, color: theme.primary_color, fontSize: '0.8rem', fontWeight: 700, marginBottom: 16 }}>
                <DynamicIcon name={theme.icons?.primary} size={15} />
                {theme.labels?.hero_badge || theme.industry_label}
              </div>
              <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2.2rem, 4.4vw, 3.4rem)', lineHeight: 1.08, margin: '0 0 16px', color: theme.text_color }}>
                {site.company_name}
              </h1>
              <p style={{ fontSize: '1.12rem', color: theme.muted_color, margin: '0 0 28px', lineHeight: 1.65 }}>
                {site.tagline}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
                <a href="#contact" style={{ background: theme.primary_color, color: '#fff', padding: '13px 26px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={16} />
                  {theme.labels?.cta_primary || 'Book Consultation'}
                </a>
                <a href="#gallery" style={{ background: '#fff', border: '1px solid rgba(15,23,42,0.14)', color: theme.text_color, padding: '13px 22px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {theme.labels?.portfolio_heading || 'View Work'}
                  <ArrowRight size={16} />
                </a>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: '0.86rem', color: theme.muted_color }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} color={theme.primary_color} /> Verified {theme.industry_label} Specialist
                </span>
              </div>
            </div>
            <div style={{ borderRadius: cardRadius, overflow: 'hidden', boxShadow: '0 22px 50px rgba(15,23,42,0.14)', border: '6px solid #fff' }}>
              <img src={theme.banner_image_url} alt={theme.industry_label} style={{ width: '100%', height: 380, objectFit: 'cover', display: 'block' }} />
            </div>
          </div>
        </section>
      ) : (
        <section
          style={{
            position: 'relative',
            minHeight: 490,
            display: 'flex',
            alignItems: 'center',
            padding: '84px 24px',
            background: theme.secondary_color,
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
              opacity: 0.42,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(95deg, ${theme.secondary_color}f2 0%, ${theme.primary_color}cc 62%, ${theme.primary_color}40 100%)`,
            }}
          />
          <div className="site-inner" style={{ position: 'relative', width: '100%' }}>
            <div style={{ maxWidth: 680 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.16)',
                  backdropFilter: 'blur(6px)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  marginBottom: 18,
                }}
              >
                <DynamicIcon name={theme.icons?.primary} size={15} />
                {theme.labels?.hero_badge || theme.industry_label}
              </div>
              <h1
                style={{
                  fontFamily: theme.heading_font,
                  fontSize: 'clamp(2.3rem, 4.8vw, 3.6rem)',
                  lineHeight: 1.08,
                  margin: '0 0 16px',
                }}
              >
                {site.company_name}
              </h1>
              <p style={{ fontSize: '1.16rem', color: 'rgba(255,255,255,0.92)', margin: '0 0 28px', lineHeight: 1.65 }}>
                {site.tagline}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', marginBottom: 24 }}>
                <a
                  href="#contact"
                  style={{
                    background: theme.accent_color,
                    color: '#fff',
                    padding: '13px 26px',
                    borderRadius: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Phone size={16} />
                  {theme.labels?.cta_primary || 'Book Consultation'}
                </a>
                <a
                  href="#gallery"
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    border: '1px solid rgba(255,255,255,0.35)',
                    color: '#fff',
                    padding: '13px 22px',
                    borderRadius: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {theme.labels?.portfolio_heading || 'View Work'}
                  <ArrowRight size={16} />
                </a>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: '0.88rem', color: 'rgba(255,255,255,0.88)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} color={theme.accent_color} /> Verified {theme.industry_label} Specialist
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} color={theme.accent_color} /> Direct Support &amp; Consultation
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      <HighlightsBar theme={theme} />
      <StatsSection site={site} theme={theme} />
      <AboutSection site={site} theme={theme} variant="collage" />
      <ServicesSection site={site} theme={theme} cardRadius={cardRadius} variant="top-bar" />
      <PortfolioSection site={site} theme={theme} variant="grid" />
      <GallerySection site={site} theme={theme} variant="grid" />
      <FounderSection site={site} theme={theme} />
      <ReviewsSection site={site} theme={theme} />
      <LocationMapSection site={site} theme={theme} />
      <ContactFooter site={site} theme={theme} />
    </div>
  );
}
