import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  Check,
  Minus,
  ExternalLink,
  Copy,
  PartyPopper,
  CreditCard,
  Palette,
} from 'lucide-react';
import { getMyWebsites, patchWebsite } from '../api/website/websiteApi';
import { getIndustryTheme } from '../api/themes/themesApi';
import { formatINR } from '../utils/media';
import { mergeThemeOverrides, hasActiveOverrides } from '../utils/themeMerge';
import SiteRenderer from '../components/templates/SiteRenderer';
import TemplatePreviewModal from '../components/TemplatePreviewModal';
import TemplateCustomizerModal from '../components/TemplateCustomizerModal';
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
  const [customizeTemplate, setCustomizeTemplate] = useState(null);
  const [checkoutTemplate, setCheckoutTemplate] = useState(null);
  const [checkoutOverrides, setCheckoutOverrides] = useState(null);
  const [customThemes, setCustomThemes] = useState({});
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
        setCustomThemes((w && w.custom_themes && typeof w.custom_themes === 'object') ? w.custom_themes : {});
        const industryKey = (w && w.industry) || 'hospital';
        const themeRes = await getIndustryTheme(industryKey);
        setTheme(themeRes.theme);
        setTemplates(themeRes.templates || []);
      })
      .catch((err) => showToast(err.message || 'Could not load templates.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveCustomization = async (tierKey, overrides, options = {}) => {
    const cleaned = overrides && typeof overrides === 'object' ? { ...overrides } : {};
    const nextMap = { ...customThemes };
    if (hasActiveOverrides(cleaned)) {
      nextMap[tierKey] = cleaned;
    } else {
      delete nextMap[tierKey];
    }
    setCustomThemes(nextMap);

    if (website && website._id) {
      try {
        const res = await patchWebsite(website._id, { custom_themes: nextMap });
        if (res.website) setWebsite(res.website);
        if (!options.silent) {
          showToast('Style customization saved!');
        }
      } catch (err) {
        if (!options.silent) {
          showToast(err.message || 'Could not save customization.', 'error');
        }
      }
    } else if (!options.silent) {
      showToast('Style applied to preview! Save your business details to publish it.');
    }
  };

  const handleSelectPlan = (tpl, explicitOverrides = null) => {
    if (!website) {
      showToast('Please save your business details first to publish this plan.');
      navigate('/business-form');
      return;
    }
    const chosen = explicitOverrides || customThemes[tpl.tier_key] || null;
    setCheckoutOverrides(chosen);
    setCheckoutTemplate(tpl);
  };

  const handleCheckoutSuccess = (res) => {
    setCheckoutTemplate(null);
    setCheckoutOverrides(null);
    setWebsite(res.website);
    if (res.website?.custom_themes) {
      setCustomThemes(res.website.custom_themes);
    }
    setPublishedResult(res);
    showToast('Payment successful! Your unique live URL is ready.');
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
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              margin: '0 0 8px',
              fontSize: 'clamp(1.9rem, 3.2vw, 2.6rem)',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: '#111318',
            }}
          >
            {website?.is_published ? 'Upgrade your template' : 'Choose your template'}
          </h1>
          <p style={{ margin: 0, color: '#5f6672', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: 999,
                background: theme?.primary_color || '#111318',
                display: 'inline-block',
              }}
            />
            <span>
              Themed for <strong style={{ color: '#111318' }}>{theme?.industry_label || 'your industry'}</strong>
              {website?.company_name ? `, with ${website.company_name}'s details.` : ', with live interactive previews.'}
            </span>
            <Link
              to="/business-form"
              style={{ color: '#111318', textDecoration: 'underline', textUnderlineOffset: 3, fontWeight: 500 }}
            >
              Change industry
            </Link>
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

        <div className="templates-grid">
          {templates.map((tpl) => {
            const isCurrent = Boolean(website?.is_published && website?.selected_tier === tpl.tier_key);
            const tierOverrides = customThemes[tpl.tier_key] || null;
            const isCustomized = hasActiveOverrides(tierOverrides);
            const mergedCardTheme = mergeThemeOverrides(theme, tierOverrides);
            return (
              <div
                key={tpl.tier_key}
                className={`template-card ${isCurrent ? 'is-current' : ''}`}
              >
                <div className="template-mini-preview" onClick={() => setPreviewTemplate(tpl)} style={{ cursor: 'pointer' }}>
                  <div className="template-mini-scale">
                    <SiteRenderer site={displaySite} theme={mergedCardTheme} tierKey={tpl.tier_key} />
                  </div>
                  <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {isCurrent && (
                      <span className="badge badge-success" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        Current plan
                      </span>
                    )}
                    {isCustomized && (
                      <span className="badge badge-soft-blue" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                        <Palette size={11} /> Customized
                      </span>
                    )}
                  </div>
                </div>

                <div className="template-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', color: '#111318' }}>
                      {tpl.tier_name}
                    </h3>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: '#111318', letterSpacing: '-0.02em' }}>
                      {formatINR(tpl.price).replace('/-', '')}
                    </div>
                  </div>
                  <p style={{ margin: '6px 0 16px', fontSize: 14, color: '#5f6672', lineHeight: 1.5 }}>
                    {tpl.description}
                  </p>

                  <ul
                    style={{
                      listStyle: 'none',
                      padding: 0,
                      margin: '0 0 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      flex: 1,
                    }}
                  >
                    {tpl.included_features.map((feat) => (
                      <li key={feat} style={{ display: 'flex', gap: 9, fontSize: 13.5, color: '#374151' }}>
                        <Check size={15} color="#3b76b0" style={{ flexShrink: 0, marginTop: 3 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, minWidth: 96 }}
                      onClick={() => setCustomizeTemplate(tpl)}
                    >
                      <Palette size={14} /> Customize
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, minWidth: 88 }}
                      onClick={() => setPreviewTemplate(tpl)}
                    >
                      <Eye size={14} /> Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1.35, minWidth: 136 }}
                      onClick={() => handleSelectPlan(tpl)}
                    >
                      <CreditCard size={14} />
                      {isCurrent ? 'Buy New Link' : `Select ${tpl.tier_name}`}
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
        theme={mergeThemeOverrides(theme, previewTemplate ? customThemes[previewTemplate.tier_key] : null)}
        template={previewTemplate}
        onSelect={handleSelectPlan}
      />

      <TemplateCustomizerModal
        open={Boolean(customizeTemplate)}
        onClose={() => setCustomizeTemplate(null)}
        site={displaySite}
        baseTheme={theme}
        template={customizeTemplate}
        initialOverrides={customizeTemplate ? customThemes[customizeTemplate.tier_key] : null}
        onSave={handleSaveCustomization}
        onSelectAndPay={handleSelectPlan}
      />

      <CheckoutModal
        open={Boolean(checkoutTemplate)}
        onClose={() => {
          setCheckoutTemplate(null);
          setCheckoutOverrides(null);
        }}
        website={website}
        template={checkoutTemplate}
        theme={mergeThemeOverrides(theme, checkoutOverrides)}
        themeOverrides={checkoutOverrides}
        onSuccess={handleCheckoutSuccess}
      />

      <Toast toast={toast} />
    </div>
  );
}
