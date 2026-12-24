import React from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { DynamicIcon } from '../../utils/industryIcons';
import {
  SiteNavbar,
  AboutSection,
  ServicesSection,
  FounderSection,
  StatsSection,
  LocationMapSection,
  ContactFooter,
} from './SiteBlocks';

export default function StandardTemplate({ site, theme }) {
  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Founder', href: '#founder' },
    { label: 'Location', href: '#location' },
    { label: 'Contact', href: '#contact' },
  ];

  const cardRadius = theme.card_radius || theme.tier_styles?.standard?.card_radius || '14px';
  const heroLayout = theme.hero_layout || 'split';

  return (
    <div style={{ fontFamily: theme.body_font, color: theme.text_color, background: '#fff' }}>
      <SiteNavbar site={site} theme={theme} navItems={navItems} />

      {heroLayout === 'centered' ? (
        <section
          style={{
            background: `linear-gradient(180deg, ${theme.surface_color} 0%, #ffffff 100%)`,
            padding: '74px 24px',
            textAlign: 'center',
            borderBottom: '1px solid rgba(15,23,42,0.06)',
          }}
        >
          <div className="site-inner" style={{ maxWidth: 820 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 999, background: `${theme.primary_color}18`, color: theme.primary_color, fontSize: '0.8rem', fontWeight: 800, marginBottom: 16 }}>
              <DynamicIcon name={theme.icons?.primary} size={15} />
              {theme.labels?.hero_badge || theme.industry_label}
            </span>
            <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2.2rem, 4.5vw, 3.3rem)', lineHeight: 1.1, color: theme.text_color, margin: '0 0 16px' }}>
              {site.company_name}
            </h1>
            <p style={{ fontSize: '1.12rem', color: theme.muted_color, margin: '0 auto 28px', maxWidth: 600, lineHeight: 1.65 }}>
              {site.tagline}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 32 }}>
              <a href="#contact" style={{ background: theme.primary_color, color: '#fff', padding: '13px 24px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Phone size={16} />
                {theme.labels?.cta_primary || 'Get in Touch'}
              </a>
              <a href="#services" style={{ background: '#fff', color: theme.text_color, border: '1px solid rgba(15,23,42,0.14)', padding: '13px 22px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {theme.labels?.cta_secondary || 'Explore Services'}
                <ArrowRight size={16} />
              </a>
            </div>
            <div style={{ borderRadius: cardRadius, overflow: 'hidden', boxShadow: '0 18px 42px rgba(15,23,42,0.12)', border: '5px solid #fff' }}>
              <img src={theme.banner_image_url} alt={theme.industry_label} style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
            </div>
          </div>
        </section>
      ) : heroLayout === 'full-bleed' ? (
        <section
          style={{
            position: 'relative',
            minHeight: 460,
            display: 'flex',
            alignItems: 'center',
            padding: '80px 24px',
            background: theme.secondary_color,
            color: '#fff',
            overflow: 'hidden',
          }}
        >
          <img src={theme.banner_image_url} alt={theme.industry_label} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.42 }} />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(95deg, ${theme.secondary_color}f2 0%, ${theme.primary_color}cc 62%, ${theme.primary_color}40 100%)` }} />
          <div className="site-inner" style={{ position: 'relative', width: '100%' }}>
            <div style={{ maxWidth: 650 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 999, background: 'rgba(255,255,255,0.16)', fontSize: '0.8rem', fontWeight: 800, marginBottom: 16 }}>
                <DynamicIcon name={theme.icons?.primary} size={15} />
                {theme.labels?.hero_badge || theme.industry_label}
              </span>
              <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)', lineHeight: 1.08, margin: '0 0 16px' }}>
                {site.company_name}
              </h1>
              <p style={{ fontSize: '1.12rem', color: 'rgba(255,255,255,0.9)', margin: '0 0 28px', lineHeight: 1.65 }}>
                {site.tagline}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a href="#contact" style={{ background: theme.accent_color, color: '#fff', padding: '13px 24px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={16} />
                  {theme.labels?.cta_primary || 'Get in Touch'}
                </a>
                <a href="#services" style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.35)', color: '#fff', padding: '13px 22px', borderRadius: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {theme.labels?.cta_secondary || 'Explore Services'}
                  <ArrowRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section
          style={{
            background: `linear-gradient(135deg, ${theme.surface_color} 0%, #ffffff 65%)`,
            padding: '68px 24px',
            borderBottom: '1px solid rgba(15,23,42,0.06)',
          }}
        >
          <div className="site-inner site-grid-2" style={{ alignItems: 'center', gap: 44 }}>
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: `${theme.primary_color}18`,
                  color: theme.primary_color,
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  marginBottom: 16,
                }}
              >
                <DynamicIcon name={theme.icons?.primary} size={15} />
                {theme.labels?.hero_badge || theme.industry_label}
              </span>
              <h1
                style={{
                  fontFamily: theme.heading_font,
                  fontSize: 'clamp(2.1rem, 4.3vw, 3.2rem)',
                  lineHeight: 1.12,
                  color: theme.text_color,
                  margin: '0 0 16px',
                }}
              >
                {site.company_name}
              </h1>
              <p style={{ fontSize: '1.1rem', color: theme.muted_color, margin: '0 0 28px', lineHeight: 1.65 }}>
                {site.tagline}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href="#contact"
                  style={{
                    background: theme.primary_color,
                    color: '#fff',
                    padding: '13px 24px',
                    borderRadius: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Phone size={16} />
                  {theme.labels?.cta_primary || 'Get in Touch'}
                </a>
                <a
                  href="#services"
                  style={{
                    background: '#fff',
                    color: theme.text_color,
                    border: '1px solid rgba(15,23,42,0.14)',
                    padding: '13px 22px',
                    borderRadius: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {theme.labels?.cta_secondary || 'Explore Services'}
                  <ArrowRight size={16} />
                </a>
              </div>
            </div>

            <div
              style={{
                borderRadius: cardRadius,
                overflow: 'hidden',
                boxShadow: '0 22px 48px rgba(15,23,42,0.14)',
                border: '6px solid #fff',
                position: 'relative',
              }}
            >
              <img
                src={theme.banner_image_url}
                alt={theme.industry_label}
                style={{ width: '100%', height: 370, objectFit: 'cover' }}
              />
            </div>
          </div>
        </section>
      )}

      <StatsSection site={site} theme={theme} />
      <AboutSection site={site} theme={theme} variant="collage" />
      <ServicesSection site={site} theme={theme} cardRadius={cardRadius} variant="top-bar" />
      <FounderSection site={site} theme={theme} />
      <LocationMapSection site={site} theme={theme} />
      <ContactFooter site={site} theme={theme} />
    </div>
  );
}
