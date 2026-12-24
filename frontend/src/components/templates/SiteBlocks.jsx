import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Globe,
  Star,
  ExternalLink,
  Share2,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { DynamicIcon } from '../../utils/industryIcons';
import { resolveMediaUrl } from '../../utils/media';
import GoogleMapPreview from '../GoogleMapPreview';

function getThemeGallery(theme) {
  return Array.isArray(theme?.gallery_images) ? theme.gallery_images : [];
}

export function BrandLogo({ site, theme, light = false, size = 42 }) {
  const [imgError, setImgError] = React.useState(false);
  const logoUrl = resolveMediaUrl(site.logo_url);
  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`${site.company_name} logo`}
        onError={() => setImgError(true)}
        style={{
          width: size,
          height: size,
          borderRadius: 10,
          objectFit: 'contain',
          background: '#fff',
          padding: 4,
          border: '1px solid rgba(255,255,255,0.25)',
          flexShrink: 0,
        }}
      />
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: light ? 'rgba(255,255,255,0.18)' : theme.primary_color,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        border: light ? '1px solid rgba(255,255,255,0.3)' : 'none',
      }}
    >
      <DynamicIcon name={theme.icons?.primary} size={Math.round(size * 0.52)} />
    </div>
  );
}

export function SiteNavbar({ site, theme, navItems = [], variant = 'light' }) {
  const [open, setOpen] = React.useState(false);
  const isDark = variant === 'dark';
  return (
    <nav
      className="site-navbar-root"
      style={{
        background: isDark ? theme.secondary_color : '#ffffff',
        borderBottom: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(15,23,42,0.08)',
        padding: '12px 20px',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <div
        className="site-inner"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <BrandLogo site={site} theme={theme} light={isDark} size={36} />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: theme.heading_font,
                fontWeight: 800,
                fontSize: '1.02rem',
                color: isDark ? '#fff' : theme.text_color,
                lineHeight: 1.15,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {site.company_name || 'Your Business Name'}
            </div>
            <div
              style={{
                fontSize: '0.72rem',
                color: isDark ? theme.accent_color : theme.primary_color,
                fontWeight: 600,
              }}
            >
              {theme.industry_label}
            </div>
          </div>
        </div>

        <div className="site-nav-desktop">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              style={{
                fontSize: '0.88rem',
                fontWeight: 600,
                color: isDark ? 'rgba(255,255,255,0.82)' : theme.muted_color,
              }}
            >
              {item.label}
            </a>
          ))}
          {site.contact?.phone && (
            <a
              href={`tel:${site.contact.phone}`}
              style={{
                background: isDark ? theme.accent_color : theme.primary_color,
                color: '#fff',
                padding: '8px 16px',
                borderRadius: 999,
                fontSize: '0.84rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Phone size={14} />
              {theme.labels?.cta_primary || 'Call Us'}
            </a>
          )}
        </div>

        <button
          type="button"
          className="site-nav-hamburger"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          style={{
            color: isDark ? '#fff' : theme.text_color,
            borderColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.14)',
          }}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div
          className="site-nav-mobile-drawer"
          style={{
            borderTop: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.08)',
          }}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              style={{
                fontSize: '0.92rem',
                fontWeight: 600,
                color: isDark ? '#fff' : theme.text_color,
                padding: '8px 4px',
              }}
            >
              {item.label}
            </a>
          ))}
          {site.contact?.phone && (
            <a
              href={`tel:${site.contact.phone}`}
              onClick={() => setOpen(false)}
              style={{
                background: isDark ? theme.accent_color : theme.primary_color,
                color: '#fff',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: '0.88rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 4,
              }}
            >
              <Phone size={14} />
              {theme.labels?.cta_primary || 'Call Us'}
            </a>
          )}
        </div>
      )}
    </nav>
  );
}

export function HighlightsBar({ theme, dark = false }) {
  const items = Array.isArray(theme.highlights) && theme.highlights.length > 0
    ? theme.highlights
    : ['Trusted Specialists', 'Transparent Process', 'Modern Facilities', 'Dedicated Support'];

  return (
    <div
      style={{
        background: dark ? theme.secondary_color : theme.surface_color,
        borderTop: dark ? 'none' : '1px solid rgba(15,23,42,0.06)',
        borderBottom: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(15,23,42,0.06)',
        padding: '16px 24px',
      }}
    >
      <div
        className="site-inner"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        {items.map((text, idx) => (
          <div
            key={idx}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.86rem',
              fontWeight: 600,
              color: dark ? 'rgba(255,255,255,0.9)' : theme.text_color,
            }}
          >
            <CheckCircle2 size={16} color={dark ? theme.accent_color : theme.primary_color} />
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AboutSection({ site, theme, variant = 'single', id = 'about' }) {
  const themeGallery = getThemeGallery(theme);
  const mainImg = resolveMediaUrl(theme.secondary_banner_url || theme.banner_image_url);
  const altImg = resolveMediaUrl(themeGallery[0]?.url || theme.banner_image_url);

  return (
    <section id={id} className="site-section" style={{ background: '#fff' }}>
      <div className="site-inner site-grid-2" style={{ alignItems: 'center', gap: 44 }}>
        <div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.78rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: theme.primary_color,
              marginBottom: 10,
            }}
          >
            <DynamicIcon name={theme.icons?.primary} size={15} />
            About Us
          </span>
          <h2
            style={{
              fontFamily: theme.heading_font,
              fontSize: 'clamp(1.7rem, 3vw, 2.35rem)',
              color: theme.text_color,
              margin: '0 0 16px',
              lineHeight: 1.18,
            }}
          >
            Dedicated to excellence at {site.company_name}
          </h2>
          <p
            style={{
              color: theme.muted_color,
              fontSize: '1.02rem',
              lineHeight: 1.78,
              whiteSpace: 'pre-line',
              margin: 0,
            }}
          >
            {site.about_company ||
              'Tell visitors your story, mission, and what makes your business stand out.'}
          </p>
        </div>

        {variant === 'collage' ? (
          <div className="site-collage-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 14, alignItems: 'stretch' }}>
            <img
              src={mainImg}
              alt={theme.industry_label}
              style={{
                width: '100%',
                height: 310,
                objectFit: 'cover',
                borderRadius: 18,
                boxShadow: '0 16px 36px rgba(15,23,42,0.12)',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <img
                src={altImg}
                alt={`${theme.industry_label} preview`}
                style={{
                  width: '100%',
                  height: 196,
                  objectFit: 'cover',
                  borderRadius: 18,
                  boxShadow: '0 10px 24px rgba(15,23,42,0.1)',
                }}
              />
              <div
                style={{
                  flex: 1,
                  borderRadius: 18,
                  background: theme.primary_color,
                  color: '#fff',
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ fontFamily: theme.heading_font, fontWeight: 700, fontSize: '0.96rem' }}>
                  {theme.industry_label}
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.86, marginTop: 4 }}>
                  {theme.font_style}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              borderRadius: 16,
              overflow: 'hidden',
              boxShadow: '0 14px 34px rgba(15,23,42,0.1)',
              border: `4px solid ${theme.surface_color}`,
            }}
          >
            <img
              src={mainImg}
              alt={theme.industry_label}
              style={{ width: '100%', height: 310, objectFit: 'cover' }}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export function ServicesSection({
  site,
  theme,
  cardRadius = '14px',
  variant = 'top-bar',
  id = 'services',
}) {
  const items =
    Array.isArray(site.services) && site.services.length > 0
      ? site.services
      : [
          { title: 'Core Consultation', description: 'Tailored guidance crafted to meet your specific needs.' },
          { title: 'Dedicated Service', description: 'End-to-end execution backed by experienced specialists.' },
          { title: 'Ongoing Support', description: 'Responsive follow-up and dependable long-term partnership.' },
        ];

  return (
    <section
      id={id}
      className="site-section"
      style={{ background: variant === 'minimal' ? '#fff' : theme.surface_color }}
    >
      <div className="site-inner">
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 42px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: `${theme.primary_color}14`,
              color: theme.primary_color,
              fontSize: '0.78rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            <DynamicIcon name={theme.icons?.services} size={14} />
            Services
          </span>
          <h2
            style={{
              fontFamily: theme.heading_font,
              fontSize: 'clamp(1.65rem, 3vw, 2.3rem)',
              color: theme.text_color,
              margin: '12px 0 8px',
            }}
          >
            {theme.labels?.services_heading || 'Services Offered'}
          </h2>
        </div>

        <div className="site-grid-3">
          {items.map((service, idx) => (
            <div
              key={service._id || idx}
              style={{
                background: variant === 'minimal' ? theme.surface_color : '#fff',
                borderRadius: cardRadius,
                padding: variant === 'numbered' ? 30 : 24,
                border:
                  variant === 'minimal'
                    ? '1px solid rgba(15,23,42,0.08)'
                    : '1px solid rgba(15,23,42,0.08)',
                boxShadow:
                  variant === 'numbered'
                    ? '0 14px 36px rgba(15,23,42,0.07)'
                    : variant === 'minimal'
                    ? 'none'
                    : '0 6px 20px rgba(15,23,42,0.04)',
                borderTop:
                  variant === 'top-bar'
                    ? `4px solid ${theme.primary_color}`
                    : variant === 'numbered'
                    ? `4px solid ${theme.accent_color}`
                    : '1px solid rgba(15,23,42,0.08)',
                position: 'relative',
              }}
            >
              {variant === 'numbered' ? (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 18,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: theme.primary_color,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <DynamicIcon name={theme.icons?.services} size={22} />
                  </div>
                  <span
                    style={{
                      fontFamily: theme.heading_font,
                      fontSize: '1.8rem',
                      fontWeight: 800,
                      color: `${theme.primary_color}28`,
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
              ) : (
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: `${theme.primary_color}14`,
                    color: theme.primary_color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                  }}
                >
                  <DynamicIcon name={theme.icons?.services} size={20} />
                </div>
              )}

              <h3
                style={{
                  fontFamily: theme.heading_font,
                  fontSize: variant === 'numbered' ? '1.22rem' : '1.12rem',
                  color: theme.text_color,
                  margin: '0 0 8px',
                }}
              >
                {service.title}
              </h3>
              <p style={{ margin: 0, color: theme.muted_color, fontSize: '0.94rem', lineHeight: 1.65 }}>
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StatsSection({ site, theme, dark = false }) {
  const stats = site.stats || {};
  const cards = [
    {
      label: theme.labels?.stat_projects_label || 'Total Projects Completed',
      value: Number(stats.projects_completed || 0),
    },
    {
      label: theme.labels?.stat_clients_label || 'Total Clients Served',
      value: Number(stats.clients_served || 0),
    },
  ];
  if (Number(stats.years_experience || 0) > 0) {
    cards.push({ label: 'Years of Experience', value: Number(stats.years_experience) });
  }
  if (Number(stats.team_members || 0) > 0) {
    cards.push({ label: 'Dedicated Specialists', value: Number(stats.team_members) });
  }

  return (
    <section
      className="site-section"
      style={{
        background: dark ? theme.secondary_color : theme.hero_gradient || theme.primary_color,
        color: '#fff',
        padding: '54px 24px',
      }}
    >
      <div className="site-inner">
        <div
          className="site-stats-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.min(cards.length, 4)}, minmax(0, 1fr))`,
            gap: 20,
          }}
        >
          {cards.map((card, i) => (
            <div
              key={i}
              style={{
                background: 'rgba(255,255,255,0.09)',
                border: dark
                  ? `1px solid ${theme.accent_color}55`
                  : '1px solid rgba(255,255,255,0.2)',
                borderRadius: 16,
                padding: '26px 20px',
                textAlign: 'center',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div
                style={{
                  fontFamily: theme.heading_font,
                  fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)',
                  fontWeight: 800,
                  lineHeight: 1.05,
                  color: dark ? theme.accent_color : '#fff',
                }}
              >
                {card.value.toLocaleString('en-IN')}+
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: '0.88rem',
                  color: 'rgba(255,255,255,0.86)',
                  fontWeight: 600,
                }}
              >
                {card.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FounderSection({ site, theme, dark = false, id = 'founder' }) {
  const [imgError, setImgError] = React.useState(false);
  const photo = resolveMediaUrl(site.founder_photo_url);

  React.useEffect(() => {
    setImgError(false);
  }, [photo]);

  return (
    <section id={id} className="site-section" style={{ background: '#fff' }}>
      <div className="site-inner">
        <div
          className="site-grid-2 site-founder-card"
          style={{
            background: dark ? theme.secondary_color : theme.surface_color,
            color: dark ? '#fff' : theme.text_color,
            borderRadius: 24,
            padding: dark ? 44 : 36,
            alignItems: 'center',
            gap: 36,
            border: dark ? 'none' : '1px solid rgba(15,23,42,0.08)',
            boxShadow: dark ? '0 22px 50px rgba(15,23,42,0.18)' : 'none',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {photo && !imgError ? (
              <img
                src={photo}
                alt={site.founder_name || 'Founder'}
                onError={() => setImgError(true)}
                style={{
                  width: '100%',
                  maxWidth: 260,
                  aspectRatio: '1 / 1',
                  borderRadius: 22,
                  objectFit: 'cover',
                  border: dark ? `4px solid ${theme.accent_color}` : '5px solid #fff',
                  boxShadow: '0 14px 36px rgba(15,23,42,0.18)',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  maxWidth: 260,
                  aspectRatio: '1 / 1',
                  borderRadius: 22,
                  background: dark ? 'rgba(255,255,255,0.1)' : `${theme.primary_color}18`,
                  color: dark ? theme.accent_color : theme.primary_color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: dark ? '2px solid rgba(255,255,255,0.16)' : '5px solid #fff',
                }}
              >
                <DynamicIcon name={theme.icons?.primary} size={64} />
              </div>
            )}
          </div>

          <div>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: dark ? theme.accent_color : theme.primary_color,
              }}
            >
              {theme.labels?.founder_heading || 'Meet the Founder'}
            </span>
            <h2
              style={{
                fontFamily: theme.heading_font,
                fontSize: '2rem',
                color: dark ? '#fff' : theme.text_color,
                margin: '8px 0 4px',
              }}
            >
              {site.founder_name || 'Leadership Profile'}
            </h2>
            <div
              style={{
                color: dark ? 'rgba(255,255,255,0.75)' : theme.accent_color,
                fontWeight: 700,
                fontSize: '0.92rem',
                marginBottom: 16,
              }}
            >
              {site.founder_title || `Founder, ${site.company_name}`}
            </div>
            <p
              style={{
                color: dark ? 'rgba(255,255,255,0.84)' : theme.muted_color,
                fontSize: '1rem',
                lineHeight: 1.78,
                whiteSpace: 'pre-line',
                margin: 0,
              }}
            >
              {site.about_founder ||
                'Add a short biography highlighting your founder’s vision, experience, and commitment to clients.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PortfolioSection({ site, theme, variant = 'grid', id = 'portfolio' }) {
  const userItems = Array.isArray(site.portfolio) ? site.portfolio : [];
  const themeGallery = getThemeGallery(theme);

  const items = userItems.map((item, idx) => ({
    ...item,
    resolvedImg: resolveMediaUrl(
      item.image_url ||
        themeGallery[idx % Math.max(themeGallery.length, 1)]?.url ||
        theme.secondary_banner_url ||
        theme.banner_image_url
    ),
  }));

  if (items.length === 0) return null;

  return (
    <section id={id} className="site-section" style={{ background: '#fff' }}>
      <div className="site-inner">
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 40px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: theme.primary_color,
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            <DynamicIcon name={theme.icons?.portfolio} size={15} />
            Portfolio
          </span>
          <h2
            style={{
              fontFamily: theme.heading_font,
              fontSize: 'clamp(1.7rem, 3vw, 2.3rem)',
              color: theme.text_color,
              margin: '10px 0 0',
            }}
          >
            {theme.labels?.portfolio_heading || 'Portfolio & Projects'}
          </h2>
        </div>

        <div
          className={items.length === 1 ? undefined : items.length === 2 ? 'site-grid-2' : 'site-grid-3'}
          style={items.length === 1 ? { maxWidth: 680, margin: '0 auto' } : undefined}
        >
          {items.map((item, idx) => {
            const isHeroFeature = variant === 'magazine' && idx === 0 && items.length >= 3;
            return (
              <div
                key={item._id || idx}
                style={{
                  gridColumn: isHeroFeature ? 'span 2' : undefined,
                  borderRadius: variant === 'magazine' ? 20 : 16,
                  overflow: 'hidden',
                  background: '#fff',
                  border: '1px solid rgba(15,23,42,0.08)',
                  boxShadow:
                    variant === 'magazine'
                      ? '0 16px 38px rgba(15,23,42,0.08)'
                      : '0 8px 24px rgba(15,23,42,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    height: isHeroFeature ? 280 : 200,
                    background: theme.surface_color,
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <img
                    src={item.resolvedImg}
                    alt={item.title}
                    onError={(e) => {
                      const fallback = resolveMediaUrl(theme.secondary_banner_url || theme.banner_image_url);
                      if (fallback && e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      else e.currentTarget.style.display = 'none';
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {variant === 'magazine' && idx === 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 14,
                        left: 14,
                        background: theme.accent_color,
                        color: '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: 999,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Featured
                    </span>
                  )}
                </div>
                <div style={{ padding: 22, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3
                    style={{
                      fontFamily: theme.heading_font,
                      margin: '0 0 8px',
                      fontSize: isHeroFeature ? '1.35rem' : '1.12rem',
                      color: theme.text_color,
                    }}
                  >
                    {item.title}
                  </h3>
                  <p style={{ margin: '0 0 14px', fontSize: '0.92rem', color: theme.muted_color, flex: 1 }}>
                    {item.description}
                  </p>
                  {item.project_url && (
                    <a
                      href={item.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.86rem',
                        fontWeight: 700,
                        color: theme.primary_color,
                      }}
                    >
                      View Details <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function GallerySection({ site, theme, variant = 'grid', id = 'gallery' }) {
  const userImages = Array.isArray(site.gallery_images) ? site.gallery_images : [];
  const themeImages = getThemeGallery(theme);
  const images = userImages.length > 0 ? userImages : themeImages;

  if (images.length === 0) return null;

  return (
    <section id={id} className="site-section" style={{ background: theme.surface_color }}>
      <div className="site-inner">
        <div style={{ textAlign: 'center', marginBottom: 38 }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: theme.primary_color,
            }}
          >
            Visual Showcase
          </span>
          <h2
            style={{
              fontFamily: theme.heading_font,
              fontSize: 'clamp(1.7rem, 3vw, 2.3rem)',
              color: theme.text_color,
              margin: '8px 0 0',
            }}
          >
            Gallery
          </h2>
        </div>

        <div
          className={images.length === 1 ? undefined : images.length === 2 ? 'site-grid-2' : 'site-grid-3'}
          style={
            images.length === 1
              ? { maxWidth: 720, margin: '0 auto' }
              : { gap: variant === 'mosaic' ? 16 : 22 }
          }
        >
          {images.slice(0, 6).map((img, idx) => {
            const isWide = variant === 'mosaic' && images.length >= 4 && (idx === 0 || idx === images.length - 1);
            return (
              <figure
                key={img._id || idx}
                style={{
                  margin: 0,
                  gridColumn: isWide ? 'span 2' : undefined,
                  borderRadius: variant === 'mosaic' ? 20 : 16,
                  overflow: 'hidden',
                  background: '#fff',
                  border: '1px solid rgba(15,23,42,0.08)',
                  boxShadow:
                    variant === 'mosaic'
                      ? '0 12px 30px rgba(15,23,42,0.08)'
                      : '0 6px 20px rgba(15,23,42,0.05)',
                  position: 'relative',
                }}
              >
                <img
                  src={resolveMediaUrl(img.url)}
                  alt={img.caption || `${site.company_name} photo ${idx + 1}`}
                  onError={(e) => {
                    const fallback = resolveMediaUrl(theme.gallery_images?.[0]?.url || theme.banner_image_url);
                    if (fallback && e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                    else e.currentTarget.style.display = 'none';
                  }}
                  style={{ width: '100%', height: images.length === 1 ? 360 : isWide ? 270 : 230, objectFit: 'cover' }}
                />
                {variant === 'mosaic' && img.caption ? (
                  <figcaption
                    style={{
                      position: 'absolute',
                      inset: 'auto 0 0 0',
                      padding: '28px 18px 14px',
                      background: 'linear-gradient(180deg, transparent 0%, rgba(15,23,42,0.78) 100%)',
                      fontSize: '0.9rem',
                      color: '#fff',
                      fontWeight: 600,
                    }}
                  >
                    {img.caption}
                  </figcaption>
                ) : (
                  img.caption && (
                    <figcaption
                      style={{
                        padding: '12px 16px',
                        fontSize: '0.88rem',
                        color: theme.muted_color,
                        fontWeight: 500,
                      }}
                    >
                      {img.caption}
                    </figcaption>
                  )
                )}
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ReviewsSection({ site, theme, dark = false, id = 'reviews' }) {
  const reviews = Array.isArray(site.reviews) ? site.reviews : [];
  if (reviews.length === 0) return null;

  return (
    <section
      id={id}
      className="site-section"
      style={{ background: dark ? theme.secondary_color : '#fff', color: dark ? '#fff' : theme.text_color }}
    >
      <div className="site-inner">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: dark ? theme.accent_color : theme.primary_color,
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            <DynamicIcon name={theme.icons?.reviews} size={15} />
            Testimonials
          </span>
          <h2
            style={{
              fontFamily: theme.heading_font,
              fontSize: 'clamp(1.7rem, 3vw, 2.3rem)',
              color: dark ? '#fff' : theme.text_color,
              margin: '8px 0 0',
            }}
          >
            {theme.labels?.reviews_heading || 'Client Reviews'}
          </h2>
        </div>

        <div
          className={reviews.length === 1 ? undefined : reviews.length === 2 ? 'site-grid-2' : 'site-grid-3'}
          style={reviews.length === 1 ? { maxWidth: 640, margin: '0 auto' } : undefined}
        >
          {reviews.map((rev, idx) => (
            <div
              key={rev._id || idx}
              style={{
                background: dark ? 'rgba(255,255,255,0.06)' : theme.surface_color,
                borderRadius: 20,
                padding: 26,
                border: dark ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(15,23,42,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', gap: 3 }}>
                {Array.from({ length: 5 }).map((_, starIdx) => (
                  <Star
                    key={starIdx}
                    size={16}
                    fill={starIdx < (rev.rating || 5) ? theme.accent_color : 'none'}
                    color={starIdx < (rev.rating || 5) ? theme.accent_color : '#cbd5e1'}
                  />
                ))}
              </div>
              <p
                style={{
                  margin: 0,
                  color: dark ? 'rgba(255,255,255,0.9)' : theme.text_color,
                  fontSize: '0.96rem',
                  lineHeight: 1.7,
                  fontStyle: 'italic',
                  flex: 1,
                }}
              >
                “{rev.comment}”
              </p>
              <div>
                <div style={{ fontWeight: 700, color: dark ? '#fff' : theme.text_color, fontSize: '0.92rem' }}>
                  {rev.client_name}
                </div>
                {rev.role && (
                  <div style={{ fontSize: '0.8rem', color: dark ? 'rgba(255,255,255,0.68)' : theme.muted_color }}>
                    {rev.role}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LocationMapSection({ site, theme, id = 'location' }) {
  return (
    <section id={id} className="site-section" style={{ background: theme.surface_color }}>
      <div className="site-inner">
        <div className="site-grid-2" style={{ alignItems: 'center', gap: 32 }}>
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: theme.primary_color,
                fontSize: '0.78rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              <DynamicIcon name={theme.icons?.location} size={15} />
              Visit Us
            </span>
            <h2
              style={{
                fontFamily: theme.heading_font,
                fontSize: '1.95rem',
                color: theme.text_color,
                margin: '10px 0 14px',
              }}
            >
              Find {site.company_name}
            </h2>
            {site.contact?.address && (
              <p style={{ display: 'flex', gap: 10, color: theme.muted_color, margin: '0 0 16px' }}>
                <MapPin size={18} color={theme.primary_color} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{site.contact.address}</span>
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {site.contact?.phone && (
                <a
                  href={`tel:${site.contact.phone}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 600, color: theme.primary_color }}
                >
                  <Phone size={17} /> {site.contact.phone}
                </a>
              )}
              {site.contact?.email && (
                <a
                  href={`mailto:${site.contact.email}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 600, color: theme.primary_color }}
                >
                  <Mail size={17} /> {site.contact.email}
                </a>
              )}
            </div>
          </div>

          <div>
            <GoogleMapPreview
              mapLink={site.google_map_link || site.google_map_embed_url}
              address={site.contact?.address || site.company_name}
              height={320}
              title={`${site.company_name} Location`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactFooter({ site, theme, id = 'contact' }) {
  const social = site.contact?.social_links || {};
  const socialEntries = [
    { key: 'website', label: 'Website', icon: Globe, url: social.website },
    { key: 'linkedin', label: 'LinkedIn', icon: Share2, url: social.linkedin },
    { key: 'instagram', label: 'Instagram', icon: Share2, url: social.instagram },
    { key: 'facebook', label: 'Facebook', icon: Share2, url: social.facebook },
    { key: 'twitter', label: 'Twitter / X', icon: Share2, url: social.twitter },
  ].filter((s) => s.url);

  return (
    <footer
      id={id}
      style={{
        background: theme.secondary_color || '#0f172a',
        color: '#fff',
        padding: '54px 24px 32px',
      }}
    >
      <div className="site-inner">
        <div className="site-grid-3" style={{ gap: 36, marginBottom: 36 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <BrandLogo site={site} theme={theme} light size={40} />
              <div style={{ fontFamily: theme.heading_font, fontSize: '1.2rem', fontWeight: 800 }}>
                {site.company_name}
              </div>
            </div>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.72)', fontSize: '0.92rem', lineHeight: 1.65 }}>
              {site.tagline}
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 14px', fontSize: '0.88rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: theme.accent_color }}>
              Contact Details
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem' }}>
              {site.contact?.phone && (
                <a href={`tel:${site.contact.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.88)' }}>
                  <Phone size={15} /> {site.contact.phone}
                </a>
              )}
              {site.contact?.email && (
                <a href={`mailto:${site.contact.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.88)' }}>
                  <Mail size={15} /> {site.contact.email}
                </a>
              )}
              {site.contact?.address && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: 'rgba(255,255,255,0.75)' }}>
                  <MapPin size={15} style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>{site.contact.address}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 14px', fontSize: '0.88rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: theme.accent_color }}>
              Connect
            </h4>
            {socialEntries.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {socialEntries.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.key}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: 'rgba(255,255,255,0.1)',
                        color: '#fff',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                      }}
                    >
                      <Icon size={15} /> {item.label}
                    </a>
                  );
                })}
              </div>
            ) : (
              <p style={{ margin: 0, color: 'rgba(255,255,255,0.65)', fontSize: '0.88rem' }}>
                Reach out directly via phone or email anytime.
              </p>
            )}
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: 20,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: '0.82rem',
            color: 'rgba(255,255,255,0.62)',
          }}
        >
          <span>© {new Date().getFullYear()} {site.company_name}. All rights reserved.</span>
          <span>{theme.industry_label}</span>
        </div>
      </div>
    </footer>
  );
}
