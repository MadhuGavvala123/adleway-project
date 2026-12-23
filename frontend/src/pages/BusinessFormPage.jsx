import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
  Check,
  UploadCloud,
  Star,
  Phone,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react';
import {
  getMyWebsites,
  createWebsite,
  updateWebsite,
} from '../api/website/websiteApi';
import { uploadMultipleImages } from '../api/upload/uploadApi';
import { DynamicIcon, INDUSTRY_OPTIONS } from '../utils/industryIcons';
import { getIndustryFormConfig } from '../utils/industryFormConfig';
import { resolveMediaUrl } from '../utils/media';
import ImageUploadField from '../components/ImageUploadField';
import GoogleMapPreview from '../components/GoogleMapPreview';
import Toast from '../components/Toast';

const INDUSTRY_ACCENTS = {
  hospital: ['#0f766e', '#0c2d48', '#14b8a6'],
  'it-software': ['#4338ca', '#090d1a', '#06b6d4'],
  'real-estate': ['#14532d', '#1c1917', '#ca8a04'],
  restaurant: ['#881337', '#1c1917', '#f59e0b'],
};

const EMPTY_FORM = {
  company_name: '',
  tagline: '',
  industry: 'hospital',
  about_company: '',
  logo_url: '',
  founder_name: '',
  founder_title: '',
  founder_photo_url: '',
  about_founder: '',
  gallery_images: [],
  services: [{ title: '', description: '' }],
  portfolio: [],
  stats: {
    projects_completed: 0,
    clients_served: 0,
    years_experience: 0,
    team_members: 0,
  },
  reviews: [],
  google_map_link: '',
  contact: {
    phone: '',
    email: '',
    address: '',
    social_links: {
      website: '',
      linkedin: '',
      instagram: '',
      facebook: '',
      twitter: '',
    },
  },
};

export default function BusinessFormPage() {
  const navigate = useNavigate();
  const [activeIdx, setActiveIdx] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [existingId, setExistingId] = useState(null);
  const [isPublished, setIsPublished] = useState(false);
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const cfg = getIndustryFormConfig(form.industry);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    getMyWebsites()
      .then((res) => {
        if (res.website) {
          const w = res.website;
          setExistingId(w._id);
          setIsPublished(Boolean(w.is_published));
          setSlug(w.slug || '');
          setForm({
            company_name: w.company_name || '',
            tagline: w.tagline || '',
            industry: w.industry || 'hospital',
            about_company: w.about_company || '',
            logo_url: w.logo_url || '',
            founder_name: w.founder_name || '',
            founder_title: w.founder_title || '',
            founder_photo_url: w.founder_photo_url || '',
            about_founder: w.about_founder || '',
            gallery_images: w.gallery_images || [],
            services: w.services?.length ? w.services : [{ title: '', description: '' }],
            portfolio: w.portfolio || [],
            stats: {
              projects_completed: w.stats?.projects_completed ?? 0,
              clients_served: w.stats?.clients_served ?? 0,
              years_experience: w.stats?.years_experience ?? 0,
              team_members: w.stats?.team_members ?? 0,
            },
            reviews: w.reviews || [],
            google_map_link: w.google_map_link || '',
            contact: {
              phone: w.contact?.phone || '',
              email: w.contact?.email || '',
              address: w.contact?.address || '',
              social_links: {
                website: w.contact?.social_links?.website || '',
                linkedin: w.contact?.social_links?.linkedin || '',
                instagram: w.contact?.social_links?.instagram || '',
                facebook: w.contact?.social_links?.facebook || '',
                twitter: w.contact?.social_links?.twitter || '',
              },
            },
          });
        }
      })
      .catch((err) => setError(err.message || 'Could not load existing website data.'))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateStat = (key, rawValue) => {
    const num = rawValue === '' ? '' : Math.max(0, Math.floor(Number(rawValue)));
    setForm((prev) => ({
      ...prev,
      stats: { ...prev.stats, [key]: Number.isNaN(num) ? 0 : num },
    }));
  };

  const updateContact = (key, value) =>
    setForm((prev) => ({ ...prev, contact: { ...prev.contact, [key]: value } }));

  const updateSocial = (key, value) =>
    setForm((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        social_links: { ...prev.contact.social_links, [key]: value },
      },
    }));

  const updateListItem = (listKey, index, field, value) => {
    setForm((prev) => {
      const next = [...prev[listKey]];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, [listKey]: next };
    });
  };

  const addListItem = (listKey, templateObj) => {
    setForm((prev) => ({ ...prev, [listKey]: [...prev[listKey], templateObj] }));
  };

  const removeListItem = (listKey, index) => {
    setForm((prev) => ({
      ...prev,
      [listKey]: prev[listKey].filter((_, i) => i !== index),
    }));
  };

  const handleGalleryUpload = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    setGalleryUploading(true);
    setError('');
    try {
      const res = await uploadMultipleImages(fileList);
      const urls = res.urls || (res.url ? [res.url] : []);
      setForm((prev) => ({
        ...prev,
        gallery_images: [
          ...prev.gallery_images,
          ...urls.map((u) => ({ url: u, caption: '' })),
        ],
      }));
      showToast(`Uploaded ${urls.length} image(s).`);
    } catch (err) {
      setError(err.message || 'Gallery upload failed.');
    } finally {
      setGalleryUploading(false);
    }
  };

  const handleSave = async (goToTemplates = false) => {
    setError('');

    if (!form.company_name.trim() || !form.tagline.trim() || !form.about_company.trim()) {
      setActiveIdx(0);
      setError(cfg.validationMsg);
      return;
    }

    const payload = {
      ...form,
      services: form.services.filter((s) => s.title.trim() || s.description.trim()),
      portfolio: form.portfolio.filter((p) => p.title.trim()),
      reviews: form.reviews.filter((r) => r.client_name.trim() && r.comment.trim()),
      stats: {
        projects_completed: Math.max(0, Math.floor(Number(form.stats.projects_completed || 0))),
        clients_served: Math.max(0, Math.floor(Number(form.stats.clients_served || 0))),
        years_experience: Math.max(0, Math.floor(Number(form.stats.years_experience || 0))),
        team_members: Math.max(0, Math.floor(Number(form.stats.team_members || 0))),
      },
    };

    setSaving(true);
    try {
      let res;
      if (existingId) {
        res = await updateWebsite(existingId, payload);
      } else {
        res = await createWebsite(payload);
        setExistingId(res.website._id);
      }
      showToast(res.message || 'Details saved!');
      if (goToTemplates) {
        navigate('/templates');
      }
    } catch (err) {
      setError(err.message || 'Failed to save details.');
    } finally {
      setSaving(false);
    }
  };

  const completionChecks = [
    Boolean(form.company_name.trim() && form.tagline.trim() && form.about_company.trim()),
    Boolean(form.logo_url || form.founder_name.trim() || form.about_founder.trim()),
    Boolean(
      form.services.some((s) => s.title.trim()) ||
        form.portfolio.length > 0 ||
        form.gallery_images.length > 0
    ),
    Boolean(
      Number(form.stats.projects_completed) > 0 ||
        Number(form.stats.clients_served) > 0 ||
        Number(form.stats.years_experience) > 0
    ),
    Boolean(form.google_map_link.trim() || form.reviews.length > 0),
    Boolean(form.contact.phone.trim() || form.contact.email.trim() || form.contact.address.trim()),
  ];
  const completedCount = completionChecks.filter(Boolean).length;
  const progressPct = Math.round((completedCount / completionChecks.length) * 100);

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 40 }}>
          <div className="spinner spinner-dark" />
          <span>Loading form...</span>
        </div>
      </div>
    );
  }

  const sections = cfg.sections;
  const currentSection = sections[activeIdx];
  const activeIndustryLabel =
    INDUSTRY_OPTIONS.find((opt) => opt.key === form.industry)?.label || form.industry;

  return (
    <div className="page-shell">
      <div className="container">
        <div className="form-hero-banner">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="eyebrow">
                  <Sparkles size={13} />
                  {isPublished ? 'Live Edit Mode' : cfg.pageEyebrow}
                </span>
                <span className="badge badge-soft-blue">{activeIndustryLabel}</span>
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  margin: '0 0 6px',
                  fontSize: 'clamp(1.65rem, 3vw, 2.3rem)',
                  fontWeight: 500,
                  letterSpacing: '-0.02em',
                  color: '#000000',
                }}
              >
                {isPublished ? `Edit ${form.company_name}` : cfg.pageTitle}
              </h1>
              <p style={{ margin: 0, color: '#4b5563', fontSize: 15 }}>
                {isPublished
                  ? `Updates saved here reflect immediately on /site/${slug}.`
                  : 'Complete the sections below — your labels and templates automatically adapt to your industry.'}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSave(false)} disabled={saving}>
                <Save size={15} />
                {saving ? 'Saving...' : isPublished ? 'Save & Update Live Site' : 'Save Draft'}
              </button>
              <span style={{ fontSize: 12, fontWeight: 500, color: '#101585', fontFamily: 'var(--font-mono)' }}>
                {completedCount}/{completionChecks.length} sections ready · {progressPct}%
              </span>
            </div>
          </div>

          <div className="form-progress-track">
            <div className="form-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="step-tabs">
          {sections.map((sec, idx) => {
            const isDone = completionChecks[idx];
            return (
              <button
                key={sec.id}
                type="button"
                className={`step-tab ${idx === activeIdx ? 'active' : isDone ? 'done' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="step-num" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  {isDone && idx !== activeIdx ? <Check size={11} /> : null}
                  Part {sec.label}
                </span>
                <span className="step-title">{sec.title}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 18 }}>
            {error}
          </div>
        )}

        <div className="card card-pad animate-float-up" style={{ padding: 30 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 24,
              paddingBottom: 16,
              borderBottom: '1px solid #e8e6e6',
            }}
          >
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  margin: 0,
                  fontSize: 24,
                  fontWeight: 500,
                  letterSpacing: '-0.02em',
                }}
              >
                {currentSection.title}
              </h2>
              <span className="hint">
                Part {currentSection.label} of {sections.length}
              </span>
            </div>
            {isPublished ? (
              <span className="badge badge-success">
                <CheckCircle2 size={13} /> Live Updates Enabled
              </span>
            ) : (
              <span className="badge badge-slate">{activeIndustryLabel}</span>
            )}
          </div>

          {activeIdx === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="field">
                <label className="label">
                  Choose Your Industry <span className="req">*</span>
                </label>
                <div className="industry-picker-grid">
                  {INDUSTRY_OPTIONS.map((opt) => {
                    const active = form.industry === opt.key;
                    const swatches = INDUSTRY_ACCENTS[opt.key] || ['#166aea', '#101585', '#bfc8e8'];
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        className={`industry-picker-card ${active ? 'active' : ''}`}
                        onClick={() => updateField('industry', opt.key)}
                      >
                        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="industry-picker-icon">
                            <DynamicIcon name={opt.icon} size={19} />
                          </span>
                          {active && (
                            <span
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: 50,
                                background: '#166aea',
                                color: '#fff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Check size={13} />
                            </span>
                          )}
                        </div>
                        <strong style={{ fontSize: 14, color: '#000000', lineHeight: 1.25 }}>
                          {opt.label}
                        </strong>
                        <div style={{ display: 'flex', gap: 5 }}>
                          {swatches.map((hex) => (
                            <span
                              key={hex}
                              style={{
                                width: 14,
                                height: 14,
                                borderRadius: 50,
                                background: hex,
                                border: '1px solid rgba(0,0,0,0.08)',
                              }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <span className="hint">All form fields and website templates adapt immediately to your chosen industry.</span>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="company-name">
                    {cfg.nameLabel} <span className="req">*</span>
                  </label>
                  <input
                    id="company-name"
                    className="input"
                    placeholder={cfg.namePlaceholder}
                    value={form.company_name}
                    onChange={(e) => updateField('company_name', e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label" htmlFor="tagline">
                    Tagline <span className="req">*</span>
                  </label>
                  <input
                    id="tagline"
                    className="input"
                    placeholder={cfg.taglinePlaceholder}
                    value={form.tagline}
                    onChange={(e) => updateField('tagline', e.target.value)}
                  />
                </div>

                <div className="field field-full">
                  <label className="label" htmlFor="about-company">
                    {cfg.aboutLabel} <span className="req">*</span>
                  </label>
                  <textarea
                    id="about-company"
                    className="textarea"
                    style={{ minHeight: 144 }}
                    placeholder={cfg.aboutPlaceholder}
                    value={form.about_company}
                    onChange={(e) => updateField('about_company', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {activeIdx === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="form-subsection-panel">
                <div className="form-grid">
                  <ImageUploadField
                    label={cfg.logoLabel}
                    value={form.logo_url}
                    onChange={(url) => updateField('logo_url', url)}
                    hint="Square PNG, JPG, or WebP logo with instant preview"
                  />

                  <ImageUploadField
                    label={cfg.founderPhotoLabel}
                    value={form.founder_photo_url}
                    onChange={(url) => updateField('founder_photo_url', url)}
                    hint="Portrait PNG, JPG, or WebP (Standard, Professional & Premium plans)"
                    circular
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="founder-name">
                    {cfg.founderNameLabel}
                  </label>
                  <input
                    id="founder-name"
                    className="input"
                    placeholder={cfg.founderNamePlaceholder}
                    value={form.founder_name}
                    onChange={(e) => updateField('founder_name', e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label" htmlFor="founder-title">
                    {cfg.founderTitleLabel}
                  </label>
                  <input
                    id="founder-title"
                    className="input"
                    placeholder={cfg.founderTitlePlaceholder}
                    value={form.founder_title}
                    onChange={(e) => updateField('founder_title', e.target.value)}
                  />
                </div>

                <div className="field field-full">
                  <label className="label" htmlFor="about-founder">
                    {cfg.founderBioLabel}
                  </label>
                  <textarea
                    id="about-founder"
                    className="textarea"
                    placeholder={cfg.founderBioPlaceholder}
                    value={form.about_founder}
                    onChange={(e) => updateField('about_founder', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {activeIdx === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="form-subsection-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{cfg.servicesHeading}</h3>
                    <span className="hint">Included in all website plans</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => addListItem('services', { title: '', description: '' })}
                  >
                    <Plus size={15} /> {cfg.servicesAddLabel}
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {form.services.map((svc, idx) => (
                    <div key={idx} className="item-row-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <span className="item-index-badge">#{idx + 1}</span>
                        {form.services.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => removeListItem('services', idx)}
                          >
                            <Trash2 size={13} /> {cfg.servicesRemoveLabel}
                          </button>
                        )}
                      </div>
                      <div className="form-grid">
                        <div className="field">
                          <label className="label">{cfg.serviceTitleLabel}</label>
                          <input
                            className="input"
                            placeholder={cfg.serviceTitlePlaceholder}
                            value={svc.title}
                            onChange={(e) => updateListItem('services', idx, 'title', e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <label className="label">Short Description</label>
                          <input
                            className="input"
                            placeholder={cfg.serviceDescPlaceholder}
                            value={svc.description}
                            onChange={(e) => updateListItem('services', idx, 'description', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-subsection-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{cfg.portfolioHeading}</h3>
                    <span className="hint">Featured in Professional &amp; Premium plans</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => addListItem('portfolio', { title: '', description: '', image_url: '', project_url: '' })}
                  >
                    <Plus size={15} /> {cfg.portfolioAddLabel}
                  </button>
                </div>
                {form.portfolio.length === 0 ? (
                  <div className="form-empty-drop">
                    {cfg.portfolioEmpty} Click <strong>{cfg.portfolioAddLabel}</strong> to showcase your work.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {form.portfolio.map((item, idx) => (
                      <div key={idx} className="item-row-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                          <span className="item-index-badge">#{idx + 1}</span>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => removeListItem('portfolio', idx)}
                          >
                            <Trash2 size={13} /> {cfg.portfolioRemoveLabel}
                          </button>
                        </div>
                        <div className="form-grid">
                          <div className="field">
                            <label className="label">{cfg.portfolioTitleLabel}</label>
                            <input
                              className="input"
                              placeholder={cfg.portfolioTitlePlaceholder}
                              value={item.title}
                              onChange={(e) => updateListItem('portfolio', idx, 'title', e.target.value)}
                            />
                          </div>
                          <div className="field">
                            <label className="label">External Link (Optional)</label>
                            <input
                              className="input"
                              placeholder="https://..."
                              value={item.project_url}
                              onChange={(e) => updateListItem('portfolio', idx, 'project_url', e.target.value)}
                            />
                          </div>
                          <div className="field field-full">
                            <label className="label">Description</label>
                            <input
                              className="input"
                              placeholder={cfg.portfolioDescPlaceholder}
                              value={item.description}
                              onChange={(e) => updateListItem('portfolio', idx, 'description', e.target.value)}
                            />
                          </div>
                          <div className="field field-full">
                            <ImageUploadField
                              label="Photo (Optional)"
                              value={item.image_url}
                              onChange={(url) => updateListItem('portfolio', idx, 'image_url', url)}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-subsection-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{cfg.galleryHeading}</h3>
                    <span className="hint">Upload multiple PNG, JPG, or WebP photos (Professional &amp; Premium plans)</span>
                  </div>
                  <label className="btn btn-dark btn-sm" style={{ cursor: 'pointer' }}>
                    <UploadCloud size={15} />
                    {galleryUploading ? 'Uploading...' : cfg.galleryButton}
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        handleGalleryUpload(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {form.gallery_images.length === 0 ? (
                  <div className="form-empty-drop">
                    {cfg.galleryEmpty} Upload one or more images to build your gallery grid.
                  </div>
                ) : (
                  <div className="form-grid-3">
                    {form.gallery_images.map((img, idx) => (
                      <div key={idx} className="item-row-card" style={{ padding: 10 }}>
                        <img
                          src={resolveMediaUrl(img.url)}
                          alt={img.caption || `Gallery ${idx + 1}`}
                          style={{ width: '100%', height: 148, objectFit: 'cover', borderRadius: 10, marginBottom: 8 }}
                        />
                        <input
                          className="input"
                          placeholder="Optional caption"
                          value={img.caption || ''}
                          onChange={(e) => updateListItem('gallery_images', idx, 'caption', e.target.value)}
                          style={{ fontSize: 13, padding: '8px 10px' }}
                        />
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          style={{ marginTop: 8, width: '100%' }}
                          onClick={() => removeListItem('gallery_images', idx)}
                        >
                          <Trash2 size={13} /> Remove Photo
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeIdx === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="stat-projects">
                    {cfg.statProjectsLabel}
                  </label>
                  <input
                    id="stat-projects"
                    type="number"
                    min="0"
                    step="1"
                    className="input"
                    value={form.stats.projects_completed}
                    onChange={(e) => updateStat('projects_completed', e.target.value)}
                  />
                  <span className="hint">Non-negative whole number</span>
                </div>

                <div className="field">
                  <label className="label" htmlFor="stat-clients">
                    {cfg.statClientsLabel}
                  </label>
                  <input
                    id="stat-clients"
                    type="number"
                    min="0"
                    step="1"
                    className="input"
                    value={form.stats.clients_served}
                    onChange={(e) => updateStat('clients_served', e.target.value)}
                  />
                  <span className="hint">Non-negative whole number</span>
                </div>

                <div className="field">
                  <label className="label" htmlFor="stat-years">
                    {cfg.statYearsLabel} (Optional)
                  </label>
                  <input
                    id="stat-years"
                    type="number"
                    min="0"
                    step="1"
                    className="input"
                    value={form.stats.years_experience}
                    onChange={(e) => updateStat('years_experience', e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label" htmlFor="stat-team">
                    {cfg.statTeamLabel} (Optional)
                  </label>
                  <input
                    id="stat-team"
                    type="number"
                    min="0"
                    step="1"
                    className="input"
                    value={form.stats.team_members}
                    onChange={(e) => updateStat('team_members', e.target.value)}
                  />
                </div>
              </div>

              <div
                style={{
                  background: 'linear-gradient(135deg, #000000 0%, #101585 100%)',
                  borderRadius: 20,
                  padding: 24,
                  color: '#fff',
                }}
              >
                <div style={{ fontSize: 11, opacity: 0.78, fontWeight: 500, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Live Highlight Stat Cards Preview
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                  {[
                    { label: cfg.statProjectsLabel, val: form.stats.projects_completed },
                    { label: cfg.statClientsLabel, val: form.stats.clients_served },
                    { label: cfg.statYearsLabel, val: form.stats.years_experience },
                    { label: cfg.statTeamLabel, val: form.stats.team_members },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        background: 'rgba(255,255,255,0.09)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        borderRadius: 14,
                        padding: 16,
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 500, color: '#dff994' }}>
                        {Number(item.val || 0).toLocaleString('en-IN')}+
                      </div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.82)', marginTop: 4 }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeIdx === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="form-subsection-panel">
                <h3 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 600 }}>{cfg.mapHeading}</h3>
                <p className="hint" style={{ margin: '0 0 12px' }}>
                  Paste a Google Maps share URL, an embed snippet, or type your street address to display an interactive map.
                </p>
                <input
                  className="input"
                  placeholder={cfg.mapPlaceholder}
                  value={form.google_map_link}
                  onChange={(e) => updateField('google_map_link', e.target.value)}
                  style={{ marginBottom: 14, background: '#fff' }}
                />
                <GoogleMapPreview
                  mapLink={form.google_map_link}
                  address={form.contact.address || form.company_name}
                  height={280}
                />
              </div>

              <div className="form-subsection-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{cfg.reviewsHeading}</h3>
                    <span className="hint">Featured in Professional &amp; Premium plans</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => addListItem('reviews', { client_name: '', role: '', rating: 5, comment: '' })}
                  >
                    <Plus size={15} /> {cfg.reviewsAddLabel}
                  </button>
                </div>

                {form.reviews.length === 0 ? (
                  <div className="form-empty-drop">
                    {cfg.reviewsEmpty} Click <strong>{cfg.reviewsAddLabel}</strong> to highlight positive feedback.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {form.reviews.map((rev, idx) => (
                      <div key={idx} className="item-row-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                          <span className="item-index-badge">#{idx + 1}</span>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => removeListItem('reviews', idx)}
                          >
                            <Trash2 size={13} /> {cfg.reviewsRemoveLabel}
                          </button>
                        </div>
                        <div className="form-grid-3">
                          <div className="field">
                            <label className="label">{cfg.reviewNameLabel}</label>
                            <input
                              className="input"
                              placeholder={cfg.reviewNamePlaceholder}
                              value={rev.client_name}
                              onChange={(e) => updateListItem('reviews', idx, 'client_name', e.target.value)}
                            />
                          </div>
                          <div className="field">
                            <label className="label">{cfg.reviewRoleLabel}</label>
                            <input
                              className="input"
                              placeholder={cfg.reviewRolePlaceholder}
                              value={rev.role}
                              onChange={(e) => updateListItem('reviews', idx, 'role', e.target.value)}
                            />
                          </div>
                          <div className="field">
                            <label className="label">Rating</label>
                            <div className="star-picker">
                              {[1, 2, 3, 4, 5].map((starVal) => (
                                <button
                                  key={starVal}
                                  type="button"
                                  className="star-btn"
                                  aria-label={`${starVal} stars`}
                                  onClick={() => updateListItem('reviews', idx, 'rating', starVal)}
                                >
                                  <Star
                                    size={18}
                                    fill={starVal <= (rev.rating || 5) ? '#f59e0b' : 'none'}
                                    color={starVal <= (rev.rating || 5) ? '#f59e0b' : '#9ca3af'}
                                  />
                                </button>
                              ))}
                              <span style={{ marginLeft: 4, fontSize: 12, color: '#4b5563', fontFamily: 'var(--font-mono)' }}>
                                {rev.rating || 5}/5
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="field" style={{ marginTop: 12 }}>
                          <label className="label">Review Comment</label>
                          <textarea
                            className="textarea"
                            style={{ minHeight: 74 }}
                            placeholder={cfg.reviewCommentPlaceholder}
                            value={rev.comment}
                            onChange={(e) => updateListItem('reviews', idx, 'comment', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeIdx === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="contact-phone">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    className="input"
                    placeholder="+91 98765 43210"
                    value={form.contact.phone}
                    onChange={(e) => updateContact('phone', e.target.value)}
                  />
                  <span className="hint">Rendered as a clickable call link on your live site.</span>
                </div>

                <div className="field">
                  <label className="label" htmlFor="contact-email">
                    Contact Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    className="input"
                    placeholder={cfg.emailPlaceholder}
                    value={form.contact.email}
                    onChange={(e) => updateContact('email', e.target.value)}
                  />
                  <span className="hint">Rendered as a clickable email link on your live site.</span>
                </div>

                <div className="field field-full">
                  <label className="label" htmlFor="contact-address">
                    {cfg.addressLabel}
                  </label>
                  <textarea
                    id="contact-address"
                    className="textarea"
                    style={{ minHeight: 84 }}
                    placeholder={cfg.addressPlaceholder}
                    value={form.contact.address}
                    onChange={(e) => updateContact('address', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-subsection-panel">
                <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 600 }}>Social Links (Optional)</h3>
                <div className="form-grid">
                  <div className="field">
                    <label className="label">Website URL</label>
                    <input
                      className="input"
                      style={{ background: '#fff' }}
                      placeholder="https://..."
                      value={form.contact.social_links.website}
                      onChange={(e) => updateSocial('website', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label className="label">LinkedIn</label>
                    <input
                      className="input"
                      style={{ background: '#fff' }}
                      placeholder="https://linkedin.com/..."
                      value={form.contact.social_links.linkedin}
                      onChange={(e) => updateSocial('linkedin', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label className="label">Instagram</label>
                    <input
                      className="input"
                      style={{ background: '#fff' }}
                      placeholder="https://instagram.com/..."
                      value={form.contact.social_links.instagram}
                      onChange={(e) => updateSocial('instagram', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label className="label">Facebook</label>
                    <input
                      className="input"
                      style={{ background: '#fff' }}
                      placeholder="https://facebook.com/..."
                      value={form.contact.social_links.facebook}
                      onChange={(e) => updateSocial('facebook', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label className="label">Twitter / X</label>
                    <input
                      className="input"
                      style={{ background: '#fff' }}
                      placeholder="https://x.com/..."
                      value={form.contact.social_links.twitter}
                      onChange={(e) => updateSocial('twitter', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {(form.contact.phone || form.contact.email || form.contact.address) && (
                <div className="form-contact-preview">
                  <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#dff994', fontWeight: 500 }}>
                    Live Contact Preview
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 14 }}>
                    {form.contact.phone && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                        <Phone size={15} color="#dff994" /> {form.contact.phone}
                      </span>
                    )}
                    {form.contact.email && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                        <Mail size={15} color="#dff994" /> {form.contact.email}
                      </span>
                    )}
                    {form.contact.address && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#d4d4d8' }}>
                        <MapPin size={15} color="#dff994" /> {form.contact.address}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid #e8e6e6',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft size={16} /> Previous
            </button>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {activeIdx < sections.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveIdx((i) => Math.min(sections.length - 1, i + 1))}
                >
                  Next <ArrowRight size={16} />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleSave(false)}
                    disabled={saving}
                  >
                    <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleSave(true)}
                    disabled={saving}
                  >
                    {isPublished ? 'Save & View Templates' : 'Save & Choose Template'}
                    <ArrowRight size={16} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}
