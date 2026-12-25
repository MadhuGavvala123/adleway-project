import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  Monitor,
  Smartphone,
  ExternalLink,
  Palette,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  getMyWebsites,
  createWebsite,
  updateWebsite,
  patchWebsite,
} from '../api/website/websiteApi';
import {
  getOrders,
  getOrderById,
  updateOrderSite,
  patchOrderTheme,
} from '../api/orders/ordersApi';
import { getIndustries, getIndustryTheme } from '../api/themes/themesApi';
import { uploadMultipleImages } from '../api/upload/uploadApi';
import { DynamicIcon, INDUSTRY_OPTIONS } from '../utils/industryIcons';
import { getIndustryFormConfig } from '../utils/industryFormConfig';
import { mergeThemeOverrides, hasActiveOverrides } from '../utils/themeMerge';
import { resolveMediaUrl } from '../utils/media';
import ImageUploadField from '../components/ImageUploadField';
import GoogleMapPreview from '../components/GoogleMapPreview';
import SiteRenderer from '../components/templates/SiteRenderer';
import TemplateCustomizerModal from '../components/TemplateCustomizerModal';
import Toast from '../components/Toast';

const SECTION_SUBTITLES = [
  'Who you are and what you do.',
  'Your logo and the leader behind the business.',
  'What you offer, featured work, and photos.',
  'Key milestones that build instant trust.',
  'Location map and customer feedback.',
  'How visitors can call, email, or visit you.',
];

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

function profileToForm(w) {
  if (!w) return EMPTY_FORM;
  return {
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
  };
}

function getOrderWebsiteId(ord) {
  if (!ord || !ord.website_id) return '';
  return String(typeof ord.website_id === 'object' ? ord.website_id._id || '' : ord.website_id);
}

function findOrderSite(ord, drafts = []) {
  if (!ord) return null;
  if (ord.site_snapshot && typeof ord.site_snapshot === 'object' && ord.site_snapshot.company_name) {
    return ord.site_snapshot;
  }
  const webId = getOrderWebsiteId(ord);
  if (webId) {
    const found = drafts.find((d) => String(d._id) === webId);
    if (found) return found;
  }
  return null;
}

function findLatestPaidForIndustry(orders = [], industryKey) {
  const target = String(industryKey || '').toLowerCase();
  const matches = orders.filter(
    (o) => String(o.site_snapshot?.industry || o.industry_key || '').toLowerCase() === target
  );
  if (matches.length === 0) return null;
  return [...matches].sort((a, b) => {
    const tA = new Date(a.updated_at || a.created_at || 0).getTime();
    const tB = new Date(b.updated_at || b.created_at || 0).getTime();
    return tB - tA;
  })[0];
}

function ScaledSiteFrame({ baseWidth, containerWidth, className = '', children }) {
  const innerRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(0);
  const scale = Math.min(1, Math.max(0.2, containerWidth / baseWidth));

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      const next = el.scrollHeight || el.offsetHeight || 0;
      if (next > 0) setContentHeight(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [baseWidth, containerWidth, children]);

  return (
    <div
      style={{
        width: '100%',
        height: contentHeight > 0 ? Math.ceil(contentHeight * scale) : 'auto',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <div
        ref={innerRef}
        className={className}
        style={{
          width: baseWidth,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function BusinessFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryOrderId = searchParams.get('order') || '';
  const queryPlan = (searchParams.get('plan') || '').toLowerCase();
  const isNewMode = searchParams.get('new') === '1' && !queryOrderId;

  const [activeIdx, setActiveIdx] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [existingId, setExistingId] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [editingOrderOverrides, setEditingOrderOverrides] = useState(null);
  const [isPublished, setIsPublished] = useState(false);
  const [slug, setSlug] = useState('');
  const [customThemes, setCustomThemes] = useState({});
  const [paidOrders, setPaidOrders] = useState([]);
  const [draftProfiles, setDraftProfiles] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [previewTier, setPreviewTier] = useState('standard');
  const [industryTheme, setIndustryTheme] = useState(null);
  const [industryList, setIndustryList] = useState([]);
  const [templatesList, setTemplatesList] = useState([]);
  const [previewViewport, setPreviewViewport] = useState('mobile');
  const [previewWidth, setPreviewWidth] = useState(296);
  const [showPreview, setShowPreview] = useState(true);
  const previewContainerRef = useRef(null);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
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
    getIndustries()
      .then((res) => {
        setIndustryList(res.themes || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    setActiveIdx(0);

    const loadOrders = getOrders().catch(() => ({ orders: [] }));

    if (queryOrderId) {
      Promise.all([getOrderById(queryOrderId), loadOrders])
        .then(([singleRes, ordRes]) => {
          const ordersArr = (ordRes && Array.isArray(ordRes.orders) ? ordRes.orders : []).filter(
            (o) => o.payment_status === 'paid' && o.generated_slug
          );
          setPaidOrders(ordersArr);
          setEditingOrder(singleRes.order || null);
          setEditingOrderOverrides(singleRes.theme_overrides || null);
          setExistingId(null);
          setIsPublished(Boolean(singleRes.order?.payment_status === 'paid'));
          setSlug(singleRes.order?.generated_slug || '');
          setSelectedOrderId(String(singleRes.order?._id || queryOrderId));
          setPreviewTier(String(singleRes.order?.tier_key || queryPlan || 'basic').toLowerCase());
          setForm(profileToForm(singleRes.site));
        })
        .catch((err) => setError(err.message || 'Could not load this live site.'))
        .finally(() => setLoading(false));
      return;
    }

    setEditingOrder(null);
    setEditingOrderOverrides(null);
    setSelectedOrderId('');

    if (isNewMode) {
      Promise.all([getMyWebsites().catch(() => ({ websites: [] })), loadOrders])
        .then(([webRes, ordRes]) => {
          const ordersArr = (ordRes && Array.isArray(ordRes.orders) ? ordRes.orders : []).filter(
            (o) => o.payment_status === 'paid' && o.generated_slug
          );
          setPaidOrders(ordersArr);
          setDraftProfiles(webRes?.websites || []);
          const boughtIndustries = new Set(
            ordersArr.map((o) => String(o.site_snapshot?.industry || o.industry_key || '').toLowerCase())
          );
          const firstUnbought =
            INDUSTRY_OPTIONS.find((opt) => !boughtIndustries.has(opt.key))?.key || 'hospital';
          setExistingId(null);
          setIsPublished(false);
          setSlug('');
          setCustomThemes({});
          setDirty(false);
          setForm({ ...EMPTY_FORM, industry: firstUnbought });
          setPreviewTier(
            queryPlan && ['basic', 'standard', 'professional', 'premium'].includes(queryPlan)
              ? queryPlan
              : 'standard'
          );
        })
        .finally(() => setLoading(false));
      return;
    }

    Promise.all([getMyWebsites(), loadOrders])
      .then(([res, ordRes]) => {
        const ordersArr = (ordRes && Array.isArray(ordRes.orders) ? ordRes.orders : []).filter(
          (o) => o.payment_status === 'paid' && o.generated_slug
        );
        const allDrafts = Array.isArray(res.websites) ? res.websites : res.website ? [res.website] : [];
        setPaidOrders(ordersArr);
        setDraftProfiles(allDrafts);

        if (ordersArr.length > 0) {
          const latestPaid = [...ordersArr].sort((a, b) => {
            const tA = new Date(a.updated_at || a.created_at || 0).getTime();
            const tB = new Date(b.updated_at || b.created_at || 0).getTime();
            return tB - tA;
          })[0];
          const orderSite = findOrderSite(latestPaid, allDrafts) || res.website;
          setEditingOrder(latestPaid);
          setEditingOrderOverrides(latestPaid.theme_overrides || null);
          setSelectedOrderId(String(latestPaid._id));
          setExistingId(null);
          setIsPublished(true);
          setSlug(latestPaid.generated_slug || '');
          setPreviewTier(String(latestPaid.tier_key || queryPlan || 'basic').toLowerCase());
          setForm(profileToForm(orderSite));
          setDirty(false);
          if (!latestPaid.site_snapshot && latestPaid._id) {
            getOrderById(latestPaid._id)
              .then((singleRes) => {
                if (singleRes?.site) {
                  setForm(profileToForm(singleRes.site));
                }
                if (singleRes?.theme_overrides) {
                  setEditingOrderOverrides(singleRes.theme_overrides);
                }
              })
              .catch(() => {});
          }
        } else if (res.website) {
          const w = res.website;
          setExistingId(w._id);
          setIsPublished(false);
          setSlug('');
          setCustomThemes(
            w.custom_themes && typeof w.custom_themes === 'object' ? w.custom_themes : {}
          );
          if (queryPlan && ['basic', 'standard', 'professional', 'premium'].includes(queryPlan)) {
            setPreviewTier(queryPlan);
          } else if (w.selected_tier) {
            setPreviewTier(String(w.selected_tier).toLowerCase());
          }
          setForm(profileToForm(w));
          setDirty(false);
        } else {
          setExistingId(null);
          setIsPublished(false);
          setSlug('');
          setForm(EMPTY_FORM);
          setDirty(false);
        }
      })
      .catch((err) => setError(err.message || 'Could not load existing website data.'))
      .finally(() => setLoading(false));
  }, [queryOrderId, queryPlan, isNewMode]);

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el || !showPreview) return;
    const measure = () => {
      if (el.clientWidth > 0) {
        setPreviewWidth(el.clientWidth);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [showPreview, previewViewport, loading]);

  useEffect(() => {
    let cancelled = false;
    getIndustryTheme(form.industry || 'hospital')
      .then((res) => {
        if (!cancelled) {
          setIndustryTheme(res.theme || null);
          setTemplatesList(res.templates || []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [form.industry]);

  const updateField = (key, value) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleIndustryChange = async (nextIndustry) => {
    if (nextIndustry === form.industry) return;
    setError('');

    const matchedOrder = findLatestPaidForIndustry(paidOrders, nextIndustry);
    const label = INDUSTRY_OPTIONS.find((opt) => opt.key === nextIndustry)?.label || nextIndustry;

    if (matchedOrder) {
      let orderSite = findOrderSite(matchedOrder, draftProfiles);
      setEditingOrder(matchedOrder);
      setEditingOrderOverrides(matchedOrder.theme_overrides || null);
      setSelectedOrderId(String(matchedOrder._id));
      setExistingId(null);
      setIsPublished(true);
      setSlug(matchedOrder.generated_slug || '');
      setPreviewTier(String(matchedOrder.tier_key || 'basic').toLowerCase());

      if (orderSite) {
        setForm(profileToForm({ ...orderSite, industry: nextIndustry }));
      } else {
        try {
          const singleRes = await getOrderById(matchedOrder._id);
          orderSite = singleRes?.site || null;
          if (singleRes?.theme_overrides) {
            setEditingOrderOverrides(singleRes.theme_overrides);
          }
          setForm(orderSite ? profileToForm({ ...orderSite, industry: nextIndustry }) : { ...EMPTY_FORM, industry: nextIndustry });
        } catch {
          setForm({ ...EMPTY_FORM, industry: nextIndustry });
        }
      }
      setDirty(false);
      showToast(`Loaded your ${label} details.`);
      return;
    }

    setEditingOrder(null);
    setEditingOrderOverrides(null);
    setSelectedOrderId('');
    setExistingId(null);
    setIsPublished(false);
    setSlug('');
    setCustomThemes({});
    setForm({ ...EMPTY_FORM, industry: nextIndustry });
    setDirty(false);
    showToast(`Started a fresh ${label} form.`);
  };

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
      custom_themes: customThemes,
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
      if (editingOrder && editingOrder._id) {
        res = await updateOrderSite(editingOrder._id, {
          ...payload,
          theme_overrides: editingOrderOverrides,
        });
        if (res.order) {
          setEditingOrder(res.order);
          setPaidOrders((prev) =>
            prev.map((o) =>
              String(o._id) === String(res.order._id)
                ? { ...o, industry_key: res.order.industry_key, site_snapshot: res.site }
                : o
            )
          );
        }
        showToast(res.message || 'Live website updated!');
        setDirty(false);
        if (goToTemplates) {
          navigate('/templates');
        }
      } else if (existingId) {
        res = await updateWebsite(existingId, payload);
        if (res.website) {
          setDraftProfiles((prev) =>
            prev.map((d) => (String(d._id) === String(res.website._id) ? res.website : d))
          );
        }
        showToast(res.message || 'Details saved!');
        setDirty(false);
        if (goToTemplates) {
          navigate('/templates');
        }
      } else {
        res = await createWebsite(payload);
        setExistingId(res.website._id);
        if (res.website) {
          setDraftProfiles((prev) => [res.website, ...prev]);
        }
        showToast(res.message || 'New business details saved!');
        setDirty(false);
        if (goToTemplates) {
          navigate('/templates');
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to save details.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCustomization = async (tierKey, overrides, options = {}) => {
    const cleaned = overrides && typeof overrides === 'object' ? { ...overrides } : {};

    if (editingOrder && editingOrder._id) {
      const nextOverride = hasActiveOverrides(cleaned) ? cleaned : null;
      setEditingOrderOverrides(nextOverride);
      try {
        await patchOrderTheme(editingOrder._id, nextOverride);
        if (!options.silent) {
          showToast('Style updated for this live URL!');
        }
      } catch (err) {
        if (!options.silent) {
          showToast(err.message || 'Could not save style customization.', 'error');
        }
      }
      return;
    }

    const nextMap = { ...customThemes };
    if (hasActiveOverrides(cleaned)) {
      nextMap[tierKey] = cleaned;
    } else {
      delete nextMap[tierKey];
    }
    setCustomThemes(nextMap);

    if (existingId) {
      try {
        await patchWebsite(existingId, { custom_themes: nextMap });
        if (!options.silent) {
          showToast('Style updated for this plan!');
        }
      } catch (err) {
        if (!options.silent) {
          showToast(err.message || 'Could not save style customization.', 'error');
        }
      }
    } else if (!options.silent) {
      showToast('Style applied to live preview!');
    }
  };

  const activePaidOrder = useMemo(
    () =>
      editingOrder ||
      paidOrders.find((o) => String(o._id) === String(selectedOrderId)) ||
      null,
    [editingOrder, paidOrders, selectedOrderId]
  );

  const activeTierKey = editingOrder
    ? String(editingOrder.tier_key || previewTier).toLowerCase()
    : previewTier;

  const activeLiveSlug = editingOrder?.generated_slug || (isPublished ? slug : '');

  const activeTemplateObj = useMemo(
    () => templatesList.find((t) => String(t.tier_key).toLowerCase() === activeTierKey) || templatesList[0] || null,
    [templatesList, activeTierKey]
  );

  const activeOverride = editingOrder
    ? editingOrderOverrides
    : (customThemes && customThemes[activeTierKey]) || null;

  const mergedPreviewTheme = useMemo(
    () => mergeThemeOverrides(industryTheme, activeOverride),
    [industryTheme, activeOverride]
  );

  const previewSite = useMemo(
    () => ({
      ...form,
      company_name: form.company_name.trim() || 'Your Business Name',
      tagline: form.tagline.trim() || 'Your tagline will appear live right here as you type.',
      about_company:
        form.about_company.trim() ||
        'Describe your mission, expertise, and story to see how your live website presents it.',
      services: form.services.some((s) => s.title.trim() || s.description.trim())
        ? form.services.filter((s) => s.title.trim() || s.description.trim())
        : [{ title: 'Signature Service', description: 'Add your services in Part 3 to update this live.' }],
      portfolio: form.portfolio.filter((p) => p.title.trim()),
      reviews: form.reviews.filter((r) => r.client_name.trim() || r.comment.trim()),
      slug: activeLiveSlug || 'preview',
      selected_tier: activeTierKey,
    }),
    [form, activeLiveSlug, activeTierKey]
  );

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
    <div className="studio-shell">
      <div className="studio-container">
        <nav className="studio-steps-bar" aria-label="Form steps">
          {sections.map((sec, idx) => {
            const isDone = completionChecks[idx];
            const isActive = idx === activeIdx;
            return (
              <button
                key={sec.id}
                type="button"
                className={`studio-step-box ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className={`studio-check-dot ${isDone ? 'done' : ''}`}>
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>{sec.title}</span>
              </button>
            );
          })}
        </nav>

        <div
          className={`studio-grid ${showPreview ? (previewViewport === 'desktop' ? 'desktop-preview' : '') : 'no-preview'}`}
        >
          <main className="studio-main">
            <div className="studio-header-row">
              <div>
                <h1 className="studio-page-title">{currentSection.title}</h1>
                <p className="studio-page-sub">
                  {editingOrder
                    ? `Editing /site/${editingOrder.generated_slug} (${editingOrder.tier_name})`
                    : SECTION_SUBTITLES[activeIdx] || 'Complete your details below.'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {editingOrder && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate('/business-form?new=1')}
                  >
                    <Plus size={14} /> New site
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowPreview((p) => !p)}
                >
                  {showPreview ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showPreview ? 'Hide preview' : 'Preview'}
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: 16 }}>
                {error}
              </div>
            )}

            <div className="studio-card animate-float-up">
              {activeIdx === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                  <div className="field">
                    <label className="label" htmlFor="industry-select">
                      Industry <span className="req">*</span>
                    </label>
                    <select
                      id="industry-select"
                      className="select"
                      value={form.industry}
                      onChange={(e) => handleIndustryChange(e.target.value)}
                    >
                      {INDUSTRY_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <div className="industry-visual-grid">
                      {INDUSTRY_OPTIONS.map((opt) => {
                        const active = form.industry === opt.key;
                        const matched = industryList.find((t) => t.industry_key === opt.key);
                        const hasPaidForIndustry = paidOrders.some(
                          (o) => String(o.site_snapshot?.industry || o.industry_key || '').toLowerCase() === opt.key
                        );
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            className={`industry-visual-card ${active ? 'active' : ''}`}
                            onClick={() => handleIndustryChange(opt.key)}
                          >
                            <div className="industry-ill-wrap">
                              {matched?.banner_image_url ? (
                                <img
                                  src={matched.banner_image_url}
                                  alt={opt.label}
                                  className="industry-photo-img"
                                  onError={(e) => {
                                    const fallback = matched.secondary_banner_url || matched.gallery_images?.[0]?.url || '';
                                    if (fallback && e.currentTarget.src !== fallback) {
                                      e.currentTarget.src = fallback;
                                    }
                                  }}
                                />
                              ) : (
                                <div
                                  className="industry-photo-fallback"
                                  style={{
                                    background: matched?.hero_gradient || '#e5e8ec',
                                  }}
                                >
                                  <DynamicIcon name={opt.icon} size={26} />
                                </div>
                              )}
                              <div className="industry-photo-scrim" />
                              {hasPaidForIndustry && (
                                <span className="industry-saved-badge">Live</span>
                              )}
                            </div>
                            <div className="industry-visual-label">
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                                <DynamicIcon name={opt.icon} size={14} />
                                {opt.label}
                              </span>
                              {active && <Check size={14} color="#3b76b0" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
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
                      <span className="hint">Your website link is made from this name.</span>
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
                          style={{ width: '100%', height: 148, objectFit: 'cover', borderRadius: 10, marginBottom: 8, background: '#f1f3f5' }}
                          onError={(e) => {
                            e.currentTarget.style.opacity = '0.35';
                          }}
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

            </div>

            <div className="studio-save-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: dirty ? '#854d0e' : '#5f6672', fontWeight: 500 }}>
                  {saving ? 'Saving...' : dirty ? 'Unsaved changes' : 'All changes saved'}
                </span>
                {activeIdx > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft size={14} /> Previous
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleSave(false)}
                  disabled={saving}
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
                </button>
                {activeIdx < sections.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setActiveIdx((i) => Math.min(sections.length - 1, i + 1))}
                  >
                    Next <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => handleSave(true)}
                    disabled={saving}
                  >
                    {editingOrder ? 'Browse Templates' : 'Save & Choose Template'}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </main>

          {showPreview && (
            <aside className="studio-preview-sticky">
              <div className="live-card-shell">
                <div className="live-card-top">
                  <span className="live-status-pill">
                    <span className="live-status-dot" />
                    Live Preview
                  </span>

                  <div className="live-card-actions">
                    <div className="live-vp-toggle">
                      <button
                        type="button"
                        className={`live-vp-btn ${previewViewport === 'mobile' ? 'active' : ''}`}
                        onClick={() => setPreviewViewport('mobile')}
                        title="Phone preview"
                        aria-label="Phone preview"
                      >
                        <Smartphone size={13} />
                      </button>
                      <button
                        type="button"
                        className={`live-vp-btn ${previewViewport === 'desktop' ? 'active' : ''}`}
                        onClick={() => setPreviewViewport('desktop')}
                        title="Desktop preview"
                        aria-label="Desktop preview"
                      >
                        <Monitor size={13} />
                      </button>
                    </div>
                    {activeTemplateObj && (
                      <button
                        type="button"
                        className="live-mini-btn"
                        onClick={() => setCustomizerOpen(true)}
                        title="Customize style"
                      >
                        <Palette size={13} />
                        <span>Style</span>
                      </button>
                    )}
                    {activeLiveSlug && (
                      <a
                        href={`/site/${activeLiveSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="live-mini-icon-btn"
                        title="Open live website"
                        aria-label="Open live website"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>

                {editingOrder && paidOrders.length > 0 ? (
                  <select
                    id="preview-order-select"
                    className="select live-card-select"
                    value={String(editingOrder._id)}
                    onChange={(e) => {
                      const found = paidOrders.find((o) => String(o._id) === e.target.value);
                      if (found) {
                        navigate(`/business-form?order=${found._id}&plan=${found.tier_key}`);
                      }
                    }}
                  >
                    {paidOrders.map((ord) => {
                      const labelName = ord.site_snapshot?.company_name || ord.website_id?.company_name || ord.tier_name;
                      return (
                        <option key={ord._id} value={String(ord._id)}>
                          {labelName} • /site/{ord.generated_slug}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="live-tier-row">
                    {['basic', 'standard', 'professional', 'premium'].map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        className={`live-tier-btn ${activeTierKey === tier ? 'active' : ''}`}
                        onClick={() => setPreviewTier(tier)}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                )}

                {previewViewport === 'mobile' ? (
                  <div className="live-card-phone">
                    <div className="live-ios-bar" aria-hidden="true">
                      <span className="live-ios-time">9:41</span>
                      <span className="live-ios-notch" />
                      <span className="live-ios-icons">
                        <svg width="13" height="9" viewBox="0 0 13 9" fill="currentColor">
                          <rect x="0" y="6" width="2.2" height="3" rx="0.6" />
                          <rect x="3.4" y="4" width="2.2" height="5" rx="0.6" />
                          <rect x="6.8" y="2" width="2.2" height="7" rx="0.6" />
                          <rect x="10.2" y="0" width="2.2" height="9" rx="0.6" />
                        </svg>
                        <svg width="16" height="9" viewBox="0 0 18 10" fill="none">
                          <rect x="0.7" y="1" width="14" height="8" rx="2" stroke="currentColor" strokeWidth="1.2" />
                          <rect x="2.4" y="2.7" width="9.8" height="4.6" rx="0.8" fill="currentColor" />
                          <rect x="15.8" y="3.3" width="1.5" height="3.4" rx="0.7" fill="currentColor" />
                        </svg>
                      </span>
                    </div>
                    <div className="live-card-phone-screen" ref={previewContainerRef}>
                      {mergedPreviewTheme ? (
                        <ScaledSiteFrame
                          baseWidth={390}
                          containerWidth={previewWidth}
                          className="site-mobile-force"
                        >
                          <SiteRenderer
                            site={previewSite}
                            theme={mergedPreviewTheme}
                            tierKey={activeTierKey}
                            isPreview
                          />
                        </ScaledSiteFrame>
                      ) : (
                        <div style={{ padding: 36, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                          Loading preview...
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="live-desktop-frame">
                    <div className="wx-mockup-chrome">
                      <div className="wx-mockup-dots">
                        <span className="wx-mockup-dot" style={{ background: '#f87171' }} />
                        <span className="wx-mockup-dot" style={{ background: '#fbbf24' }} />
                        <span className="wx-mockup-dot" style={{ background: '#34d399' }} />
                      </div>
                      <div className="wx-mockup-url" style={{ maxWidth: 'none', padding: '0 8px' }}>
                        /site/{activeLiveSlug || 'preview'}
                      </div>
                    </div>
                    <div className="desktop-preview-screen" ref={previewContainerRef}>
                      {mergedPreviewTheme ? (
                        <ScaledSiteFrame
                          baseWidth={1120}
                          containerWidth={previewWidth}
                        >
                          <SiteRenderer
                            site={previewSite}
                            theme={mergedPreviewTheme}
                            tierKey={activeTierKey}
                            isPreview
                          />
                        </ScaledSiteFrame>
                      ) : (
                        <div style={{ padding: 36, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                          Loading preview...
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="live-card-footer">
                  {saving ? (
                    <span className="live-save-pill is-saving">
                      <span className="live-save-dot" />
                      Saving changes...
                    </span>
                  ) : dirty ? (
                    <span className="live-save-pill is-dirty">
                      <span className="live-save-dot" />
                      Unsaved changes
                    </span>
                  ) : (
                    <span className="live-save-pill is-saved">
                      <Check size={12} strokeWidth={2.6} />
                      Saved
                    </span>
                  )}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      <TemplateCustomizerModal
        open={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        site={previewSite}
        baseTheme={industryTheme}
        template={activeTemplateObj}
        initialOverrides={activeOverride}
        onSave={handleSaveCustomization}
        onSelectAndPay={() => {
          setCustomizerOpen(false);
          navigate('/templates');
        }}
      />

      <Toast toast={toast} />
    </div>
  );
}
