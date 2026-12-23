import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  Check,
  Minus,
  ExternalLink,
  Copy,
  PartyPopper,
  FileEdit,
  CreditCard,
} from 'lucide-react';
import { getMyWebsites } from '../api/website/websiteApi';
import { getIndustryTheme } from '../api/themes/themesApi';
import { formatINR } from '../utils/media';
import SiteRenderer from '../components/templates/SiteRenderer';
import TemplatePreviewModal from '../components/TemplatePreviewModal';
import CheckoutModal from '../components/CheckoutModal';
import Toast from '../components/Toast';

const FEATURE_MATRIX = [
  { label: 'Company Info, Logo, Tagline & About Section', basic: true, standard: true, professional: true, premium: true },
  { label: 'Services Offered & Contact Details Footer', basic: true, standard: true, professional: true, premium: true },
  { label: 'Industry-Specific Theme (Colors, Icons, Hero Style)', basic: true, standard: true, professional: true, premium: true },
  { label: 'Founder Photo & About the Founder Profile', basic: false, standard: true, professional: true, premium: true },
  { label: 'Stats Counters (Total Projects / Total Clients)', basic: false, standard: true, professional: true, premium: true },
  { label: 'Interactive Google Map Embed', basic: false, standard: true, professional: true, premium: true },
  { label: 'Portfolio / Projects Showcase Section', basic: false, standard: false, professional: true, premium: true },
  { label: 'Image Gallery Grid & Client Reviews / Testimonials', basic: false, standard: false, professional: true, premium: true },
  { label: 'Enhanced Hero Layout, Visual Polish & Animations', basic: false, standard: false, professional: false, premium: true },
];

const DEFAULT_PREVIEW_SITE = {
  company_name: 'Pulse Heart Hospital',
  tagline: 'Expert Heart Care & Multi-Speciality Treatment',
  industry: 'hospital',
  about_company:
    'A modern multi-speciality healthcare center combining advanced diagnostics, experienced specialists, and compassionate patient support 24/7.',
  logo_url: '',
  founder_name: 'Dr. Rohan Deshmukh',
  founder_title: 'Chief Medical Director & Founder',
  founder_photo_url: '',
  about_founder:
    'With over two decades of experience in interventional cardiology and hospital leadership, dedicated to accessible, evidence-based healthcare.',
  services: [
    { title: 'Cardiology & Heart Care', description: 'Non-invasive diagnostics, angiography, and round-the-clock cardiac care.' },
    { title: 'Orthopedics & Joint Care', description: 'Minimally invasive surgery, sports injury care, and physiotherapy.' },
    { title: 'Emergency & Critical Care', description: '24/7 trauma response, ICU units, and dedicated ambulance support.' },
  ],
  portfolio: [
    {
      title: 'Hybrid Cath Lab Wing',
      description: 'State-of-the-art cardiac procedure suite serving emergency patients.',
      image_url: '',
      project_url: '',
    },
    {
      title: 'Digital Diagnostics Center',
      description: 'Fast, accurate imaging and lab reporting under one roof.',
      image_url: '',
      project_url: '',
    },
    {
      title: 'Community Health Outreach',
      description: 'Preventive screening camps and wellness education programs.',
      image_url: '',
      project_url: '',
    },
  ],
  gallery_images: [],
  stats: {
    projects_completed: 4800,
    clients_served: 32000,
    years_experience: 14,
    team_members: 160,
  },
  reviews: [
    {
      client_name: 'Priya Nair',
      role: 'Patient Family',
      rating: 5,
      comment: 'Compassionate nursing staff and clear communication throughout recovery.',
    },
    {
      client_name: 'Suresh Kulkarni',
      role: 'Verified Patient',
      rating: 5,
      comment: 'Spotless facilities, minimal waiting times, and attentive specialists.',
    },
    {
      client_name: 'Meera Iyer',
      role: 'Verified Patient',
      rating: 5,
      comment: 'Felt cared for and confident from consultation to discharge.',
    },
  ],
  google_map_link: 'Hyderabad, India',
  contact: {
    phone: '+91 98765 43210',
    email: 'care@yourbusiness.com',
    address: 'Main Road, Hyderabad, Telangana',
    social_links: {
      website: '',
      linkedin: '',
      instagram: '',
      facebook: '',
      twitter: '',
    },
  },
};

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [website, setWebsite] = useState(null);
  const [theme, setTheme] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [checkoutTemplate, setCheckoutTemplate] = useState(null);
  const [publishedResult, setPublishedResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    getMyWebsites()
      .then(async (res) => {
        const w = res.website || null;
        setWebsite(w);
        const industryKey = (w && w.industry) || 'hospital';
        const themeRes = await getIndustryTheme(industryKey);
        setTheme(themeRes.theme);
        setTemplates(themeRes.templates || []);
      })
      .catch((err) => showToast(err.message || 'Could not load templates.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectPlan = (tpl) => {
    if (!website) {
      showToast('Please save your business details first to publish this plan.');
      navigate('/business-form');
      return;
    }
    setCheckoutTemplate(tpl);
  };

  const handleCheckoutSuccess = (res) => {
    setCheckoutTemplate(null);
    setWebsite(res.website);
    setPublishedResult(res);
    showToast('Payment successful! Your website is now live.');
  };

  const copyUrl = async (slug) => {
    const url = `${window.location.origin}/site/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('Website link copied!');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Please copy the link manually.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 40 }}>
          <div className="spinner spinner-dark" />
          <span>Loading templates...</span>
        </div>
      </div>
    );
  }

  const displaySite = website || DEFAULT_PREVIEW_SITE;

  return (
    <div className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div>
          <span className="eyebrow" style={{ fontSize: 11 }}>Templates &amp; Plans</span>
          <h1 style={{ margin: '6px 0 4px', fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>
            Choose Your Website Plan
          </h1>
          <p style={{ margin: 0, color: '#5a5a5a', fontSize: 14 }}>
            {website ? (
              <>
                Personalized live previews in <strong>{theme?.industry_label}</strong> for{' '}
                <strong>{website.company_name}</strong>.
              </>
            ) : (
              <>
                Live preview in <strong>{theme?.industry_label}</strong>. Fill your business details anytime to personalize these with your own brand.
              </>
            )}
          </p>
        </div>

        {publishedResult && (
          <div
            className="card card-pad"
            style={{
              background: '#eef4ff',
              borderColor: '#cfe0ff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <PartyPopper size={26} color="#101585" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h3 style={{ margin: '0 0 4px', color: '#080808', fontWeight: 600 }}>
                  Your website is live
                </h3>
                <p style={{ margin: '0 0 4px', fontSize: 13, color: '#5a5a5a' }}>
                  Receipt <code>{publishedResult.order.transaction_ref}</code> paid ({formatINR(publishedResult.order.amount)}). Share your link:
                </p>
                <a
                  href={`/site/${publishedResult.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontWeight: 600, color: '#101585', fontSize: 14, fontFamily: 'var(--font-mono)' }}
                >
                  {window.location.origin}/site/{publishedResult.slug}
                </a>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => copyUrl(publishedResult.slug)}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a
                href={`/site/${publishedResult.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <ExternalLink size={14} /> Open live site
              </a>
            </div>
          </div>
        )}

        {theme && (
          <div
            className="card"
            style={{
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              borderLeft: `5px solid ${theme.primary_color}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {[theme.primary_color, theme.secondary_color, theme.accent_color].map((color) => (
                  <span
                    key={color}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 999,
                      background: color,
                      border: '1px solid rgba(15,23,42,0.12)',
                    }}
                  />
                ))}
              </div>
              <div>
                <strong style={{ fontSize: '0.94rem' }}>{theme.industry_label} Theme</strong>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Typography tone: {theme.font_style}</div>
              </div>
            </div>
            <Link to="/business-form" className="btn btn-ghost btn-sm">
              <FileEdit size={14} /> {website ? 'Edit Business Details' : 'Fill Business Details'}
            </Link>
          </div>
        )}

        <div className="templates-grid">
          {templates.map((tpl) => {
            const isCurrent = Boolean(website?.is_published && website?.selected_tier === tpl.tier_key);
            return (
              <div
                key={tpl.tier_key}
                className="card template-card card-hover"
                style={{
                  borderColor: isCurrent ? '#166aea' : tpl.tier_key === 'professional' ? '#166aea' : undefined,
                  borderWidth: isCurrent || tpl.tier_key === 'professional' ? 2 : 1,
                }}
              >
                <div className="template-mini-preview">
                  <div className="template-mini-scale">
                    <SiteRenderer site={displaySite} theme={theme} tierKey={tpl.tier_key} />
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{
                      position: 'absolute',
                      bottom: 12,
                      right: 12,
                      boxShadow: '0 6px 18px rgba(15,23,42,0.2)',
                    }}
                    onClick={() => setPreviewTemplate(tpl)}
                  >
                    <Eye size={15} /> Live Preview
                  </button>
                  {isCurrent && (
                    <span
                      className="badge badge-success"
                      style={{ position: 'absolute', top: 12, left: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
                    >
                      ACTIVE PLAN
                    </span>
                  )}
                </div>

                <div style={{ padding: 22, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{tpl.tier_name}</h3>
                        <span className={`badge ${tpl.tier_key === 'professional' ? 'badge-brand' : 'badge-slate'}`}>
                          {tpl.badge}
                        </span>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: '0.86rem', color: '#475569' }}>{tpl.description}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 24, fontWeight: 600, color: '#080808', letterSpacing: '-0.02em' }}>
                        {formatINR(tpl.price)}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>One-time payment</span>
                    </div>
                  </div>

                  <ul
                    style={{
                      listStyle: 'none',
                      padding: 0,
                      margin: '16px 0 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                      flex: 1,
                    }}
                  >
                    {tpl.included_features.map((feat) => (
                      <li key={feat} style={{ display: 'flex', gap: 8, fontSize: '0.86rem', color: '#334155' }}>
                        <Check size={15} color="#101585" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ flex: 1 }}
                      onClick={() => setPreviewTemplate(tpl)}
                    >
                      <Eye size={16} /> Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn-accent"
                      style={{ flex: 1.3 }}
                      onClick={() => handleSelectPlan(tpl)}
                    >
                      <CreditCard size={16} />
                      {isCurrent ? 'Renew Plan' : `Select ${tpl.tier_name}`}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card card-pad">
          <h3 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>
            Plan Feature Comparison
          </h3>
          <div className="table-scroll">
            <table className="matrix-table">
              <thead>
                <tr>
                  <th>Website Section / Capability</th>
                  <th>Basic<br />₹999/-</th>
                  <th>Standard<br />₹1,999/-</th>
                  <th>Professional<br />₹2,999/-</th>
                  <th>Premium<br />₹3,999/-</th>
                </tr>
              </thead>
              <tbody>
                {FEATURE_MATRIX.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td>{row.basic ? <Check size={16} color="#101585" /> : <Minus size={15} color="#bdbdbd" />}</td>
                    <td>{row.standard ? <Check size={16} color="#101585" /> : <Minus size={15} color="#bdbdbd" />}</td>
                    <td>{row.professional ? <Check size={16} color="#101585" /> : <Minus size={15} color="#bdbdbd" />}</td>
                    <td>{row.premium ? <Check size={16} color="#101585" /> : <Minus size={15} color="#bdbdbd" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <TemplatePreviewModal
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        site={displaySite}
        theme={theme}
        template={previewTemplate}
        onSelect={handleSelectPlan}
      />

      <CheckoutModal
        open={Boolean(checkoutTemplate)}
        onClose={() => setCheckoutTemplate(null)}
        website={website}
        template={checkoutTemplate}
        theme={theme}
        onSuccess={handleCheckoutSuccess}
      />

      <Toast toast={toast} />
    </div>
  );
}
