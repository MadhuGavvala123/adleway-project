import React from 'react';
import { Phone, Mail } from 'lucide-react';
import { DynamicIcon } from '../../utils/industryIcons';
import { SiteNavbar, AboutSection, ServicesSection, ContactFooter, BrandLogo } from './SiteBlocks';

export default function BasicTemplate({ site, theme }) {
  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Contact', href: '#contact' },
  ];

  const cardRadius = theme.card_radius || theme.tier_styles?.basic?.card_radius || '10px';
  const heroLayout = theme.hero_layout || 'centered';

  return (
    <div style={{ fontFamily: theme.body_font, color: theme.text_color, background: '#fff' }}>
      <SiteNavbar site={site} theme={theme} navItems={navItems} />

      {heroLayout === 'split' ? (
        <section
          style={{
            background: theme.surface_color,
            borderBottom: '1px solid rgba(15,23,42,0.08)',
            padding: '64px 24px',
          }}
        >
          <div className="site-inner site-grid-2" style={{ alignItems: 'center', gap: 40 }}>
            <div>
              <div style={{ marginBottom: 14 }}>
                <BrandLogo site={site} theme={theme} size={50} />
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 14px',
                  borderRadius: 999,
                  background: `${theme.primary_color}14`,
                  color: theme.primary_color,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  marginBottom: 14,
                }}
              >
                <DynamicIcon name={theme.icons?.primary} size={14} />
                {theme.labels?.hero_badge || theme.industry_label}
              </span>
              <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2rem, 4.2vw, 3rem)', lineHeight: 1.12, color: theme.text_color, margin: '0 0 14px' }}>
                {site.company_name}
              </h1>
              <p style={{ fontSize: '1.08rem', color: theme.muted_color, margin: '0 0 26px', lineHeight: 1.65 }}>
                {site.tagline}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {site.contact?.phone && (
                  <a href={`tel:${site.contact.phone}`} style={{ background: theme.primary_color, color: '#fff', padding: '12px 24px', borderRadius: 8, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Phone size={16} />
                    {theme.labels?.cta_primary || 'Contact Us'}
                  </a>
                )}
                {site.contact?.email && (
                  <a href={`mailto:${site.contact.email}`} style={{ background: '#fff', border: `1.5px solid ${theme.primary_color}`, color: theme.primary_color, padding: '12px 24px', borderRadius: 8, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Mail size={16} />
                    Email Us
                  </a>
                )}
              </div>
            </div>
            <div style={{ borderRadius: cardRadius, overflow: 'hidden', boxShadow: '0 18px 40px rgba(15,23,42,0.12)', border: '5px solid #fff' }}>
              <img src={theme.banner_image_url} alt={theme.industry_label} style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
            </div>
          </div>
        </section>
      ) : heroLayout === 'full-bleed' ? (
        <section
          style={{
            position: 'relative',
            padding: '86px 24px',
            background: theme.secondary_color,
            color: '#fff',
            overflow: 'hidden',
          }}
        >
          <img src={theme.banner_image_url} alt={theme.industry_label} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.36 }} />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, ${theme.secondary_color}f0 0%, ${theme.primary_color}cc 68%, ${theme.primary_color}55 100%)` }} />
          <div className="site-inner" style={{ position: 'relative', maxWidth: 680 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', borderRadius: 999, background: 'rgba(255,255,255,0.16)', fontSize: '0.8rem', fontWeight: 700, marginBottom: 16 }}>
              <DynamicIcon name={theme.icons?.primary} size={14} />
              {theme.labels?.hero_badge || theme.industry_label}
            </span>
            <h1 style={{ fontFamily: theme.heading_font, fontSize: 'clamp(2.1rem, 4.5vw, 3.2rem)', lineHeight: 1.1, margin: '0 0 14px' }}>
              {site.company_name}
            </h1>
            <p style={{ fontSize: '1.12rem', color: 'rgba(255,255,255,0.9)', margin: '0 0 28px', lineHeight: 1.65 }}>
              {site.tagline}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {site.contact?.phone && (
                <a href={`tel:${site.contact.phone}`} style={{ background: theme.accent_color, color: '#fff', padding: '12px 24px', borderRadius: 8, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={16} />
                  {theme.labels?.cta_primary || 'Contact Us'}
                </a>
              )}
              {site.contact?.email && (
                <a href={`mailto:${site.contact.email}`} style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.36)', color: '#fff', padding: '12px 24px', borderRadius: 8, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={16} />
                  Email Us
                </a>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section
          style={{
            background: theme.surface_color,
            borderBottom: '1px solid rgba(15,23,42,0.08)',
            padding: '80px 24px 68px',
            textAlign: 'center',
          }}
        >
          <div className="site-inner" style={{ maxWidth: 760 }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
              <BrandLogo site={site} theme={theme} size={60} />
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 14px',
                borderRadius: 999,
                background: `${theme.primary_color}14`,
                color: theme.primary_color,
                fontSize: '0.8rem',
                fontWeight: 700,
                marginBottom: 16,
              }}
            >
              <DynamicIcon name={theme.icons?.primary} size={14} />
              {theme.labels?.hero_badge || theme.industry_label}
            </span>
            <h1
              style={{
                fontFamily: theme.heading_font,
                fontSize: 'clamp(2.1rem, 4.5vw, 3.2rem)',
                lineHeight: 1.12,
                color: theme.text_color,
                margin: '0 0 14px',
              }}
            >
              {site.company_name}
            </h1>
            <p style={{ fontSize: '1.12rem', color: theme.muted_color, margin: '0 auto 28px', maxWidth: 580, lineHeight: 1.65 }}>
              {site.tagline}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              {site.contact?.phone && (
                <a
                  href={`tel:${site.contact.phone}`}
                  style={{
                    background: theme.primary_color,
                    color: '#fff',
                    padding: '12px 24px',
                    borderRadius: 8,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Phone size={16} />
                  {theme.labels?.cta_primary || 'Contact Us'}
                </a>
              )}
              {site.contact?.email && (
                <a
                  href={`mailto:${site.contact.email}`}
                  style={{
                    background: '#fff',
                    border: `1.5px solid ${theme.primary_color}`,
                    color: theme.primary_color,
                    padding: '12px 24px',
                    borderRadius: 8,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Mail size={16} />
                  Email Us
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <AboutSection site={site} theme={theme} variant="single" />
      <ServicesSection site={site} theme={theme} cardRadius={cardRadius} variant="minimal" />
      <ContactFooter site={site} theme={theme} />
    </div>
  );
}
