import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileEdit,
  Receipt,
  ExternalLink,
  Copy,
  Check,
  Plus,
  Monitor,
  Smartphone,
  RefreshCw,
  Menu,
  X,
  AlertTriangle,
  Globe,
  Eye,
  Sparkles,
  PlusCircle,
  Palette,
  Landmark,
  CreditCard,
  Wallet,
} from 'lucide-react';
import { getMyWebsites } from '../api/website/websiteApi';
import { getOrders } from '../api/orders/ordersApi';
import { getIndustryTheme, getTemplates } from '../api/themes/themesApi';
import { formatINR } from '../utils/media';
import { DynamicIcon, INDUSTRY_OPTIONS } from '../utils/industryIcons';
import { mergeThemeOverrides } from '../utils/themeMerge';
import SiteRenderer from '../components/templates/SiteRenderer';
import Toast from '../components/Toast';

const INDUSTRY_CHIP_STYLES = {
  hospital: { bg: '#e6f4f1', color: '#0f766e' },
  'it-software': { bg: '#eaeeff', color: '#3730a3' },
  'real-estate': { bg: '#edf4ee', color: '#1f5f3b' },
  restaurant: { bg: '#fdf0e8', color: '#9a3412' },
  education: { bg: '#eaf1ff', color: '#1d4ed8' },
  salon: { bg: '#fcecf3', color: '#9d174d' },
};

function getPaymentMethodMeta(method) {
  const key = String(method || '').toLowerCase();
  if (key.includes('upi')) return { label: 'UPI', Icon: Smartphone };
  if (key.includes('card')) return { label: 'Card', Icon: CreditCard };
  if (key.includes('wallet')) return { label: 'Wallet', Icon: Wallet };
  if (key.includes('net')) return { label: 'NetBanking', Icon: Landmark };
  return { label: method ? String(method).toUpperCase() : 'Razorpay', Icon: CreditCard };
}

function getIndustryMeta(key) {
  const found = INDUSTRY_OPTIONS.find((i) => i.key === key);
  return {
    label: found ? found.label : key,
    icon: found ? found.icon : 'Globe',
    style: INDUSTRY_CHIP_STYLES[key] || { bg: '#f1f3f5', color: '#374151' },
  };
}

function getIndustryLabel(key) {
  const found = INDUSTRY_OPTIONS.find((i) => i.key === key);
  return found ? found.label : key;
}

function formatSavedDate(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function countCompletedSections(site) {
  if (!site) return 0;
  const checks = [
    Boolean(site.company_name?.trim() && site.tagline?.trim() && site.about_company?.trim()),
    Boolean(site.logo_url || site.founder_name?.trim() || site.about_founder?.trim()),
    Boolean(
      site.services?.some((s) => s?.title?.trim()) ||
        site.portfolio?.length > 0 ||
        site.gallery_images?.length > 0
    ),
    Boolean(
      Number(site.stats?.projects_completed) > 0 ||
        Number(site.stats?.clients_served) > 0 ||
        Number(site.stats?.years_experience) > 0
    ),
    Boolean(site.google_map_link?.trim() || site.reviews?.length > 0),
    Boolean(site.contact?.phone?.trim() || site.contact?.email?.trim() || site.contact?.address?.trim()),
  ];
  return checks.filter(Boolean).length;
}

function ScaledDesktopPreview({ children, refreshKey }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(0.65);
  const [innerHeight, setInnerHeight] = useState(640);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const update = () => {
      const nextScale = Math.min(1, Math.max(0.35, outer.clientWidth / 1200));
      setScale(nextScale);
      setInnerHeight(inner.scrollHeight || 640);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    window.addEventListener('resize', update);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [refreshKey, children]);

  return (
    <div ref={outerRef} className="db-scale-outer">
      <div
        className="db-scale-height"
        style={{ height: Math.max(360, Math.ceil(innerHeight * scale)) }}
      >
        <div
          ref={innerRef}
          className="db-scale-inner"
          style={{
            width: 1200,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [website, setWebsite] = useState(null);
  const [orders, setOrders] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [activeTheme, setActiveTheme] = useState(null);
  const [activeView, setActiveView] = useState('overview');
  const [viewport, setViewport] = useState('desktop');
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  const loadDashboard = (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    return Promise.all([getMyWebsites(), getOrders(), getTemplates()])
      .then(([webRes, ordRes, tplRes]) => {
        const w = webRes.website || null;
        const allOrders = ordRes.orders || [];
        setWebsite(w);
        setOrders(allOrders);
        setTemplates(tplRes.templates || []);
        const firstPaid = allOrders.find((o) => o.payment_status === 'paid' && o.generated_slug);
        if (firstPaid) {
          setSelectedOrderId((prev) => prev || String(firstPaid._id));
        }
        if (isRefresh) {
          setRefreshKey((k) => k + 1);
          showToast('Preview refreshed');
        }
      })
      .catch((err) => {
        showToast(err.message || 'Could not load dashboard data.', 'error');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard(false);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const paidOrders = useMemo(
    () => orders.filter((o) => o.payment_status === 'paid' && Boolean(o.generated_slug)),
    [orders]
  );

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.payment_status !== 'paid'),
    [orders]
  );

  const pendingCount = pendingOrders.length;

  const totalPaidAmount = useMemo(
    () =>
      orders
        .filter((o) => o.payment_status === 'paid')
        .reduce((sum, o) => sum + Number(o.amount || 0), 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'paid') return orders.filter((o) => o.payment_status === 'paid');
    if (orderFilter === 'pending') return orders.filter((o) => o.payment_status !== 'paid');
    return orders;
  }, [orders, orderFilter]);

  const activeOrder = useMemo(
    () => paidOrders.find((o) => String(o._id) === String(selectedOrderId)) || paidOrders[0] || null,
    [paidOrders, selectedOrderId]
  );

  const activeSite = useMemo(() => {
    if (activeOrder) {
      if (activeOrder.site_snapshot && typeof activeOrder.site_snapshot === 'object') {
        return activeOrder.site_snapshot;
      }
      if (website) return website;
    }
    return website;
  }, [activeOrder, website]);

  const activeIndustry = activeSite?.industry || activeOrder?.industry_key || 'hospital';
  const activeTierKey = String(activeOrder?.tier_key || activeSite?.selected_tier || 'basic').toLowerCase();
  const activeTemplate = useMemo(
    () => templates.find((t) => String(t.tier_key).toLowerCase() === activeTierKey) || templates[0] || null,
    [templates, activeTierKey]
  );
  const activeTierName =
    activeOrder?.tier_name ||
    activeTemplate?.tier_name ||
    `${activeTierKey.charAt(0).toUpperCase()}${activeTierKey.slice(1)}`;
  const activePlanPrice = activeOrder?.amount ?? activeTemplate?.price ?? 0;
  const activeSlug = activeOrder?.generated_slug || (website?.is_published ? website.slug : '');
  const isLive = Boolean(activeOrder || website?.is_published);
  const liveUrl = activeSlug ? `${window.location.origin}/site/${activeSlug}` : '';
  const displayUrl = activeSlug ? `${window.location.host}/site/${activeSlug}` : '';
  const lastSaved = formatSavedDate(activeOrder?.updated_at || activeOrder?.created_at || website?.updated_at);
  const editLink = activeOrder
    ? `/business-form?order=${activeOrder._id}&plan=${activeOrder.tier_key}`
    : '/business-form';
  const completedSections = useMemo(() => countCompletedSections(activeSite), [activeSite]);
  const completionPct = Math.round((completedSections / 6) * 100);
  const pendingTotal = useMemo(
    () => pendingOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0),
    [pendingOrders]
  );

  useEffect(() => {
    if (!activeSite) return;
    let cancelled = false;
    getIndustryTheme(activeIndustry)
      .then((res) => {
        if (!cancelled) {
          setActiveTheme(res.theme || null);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeIndustry, activeSite, refreshKey]);

  const mergedTheme = useMemo(() => {
    const overrides =
      activeOrder?.theme_overrides ||
      (website?.custom_themes && website.custom_themes[activeTierKey]) ||
      null;
    return mergeThemeOverrides(activeTheme, overrides);
  }, [activeTheme, activeOrder, website, activeTierKey]);

  const copyLiveLink = async () => {
    if (!liveUrl) return;
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      showToast('Live website link copied!');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  const copyOrderLink = async (orderId, slug) => {
    const url = `${window.location.origin}/site/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedOrderId(orderId);
      showToast('Live URL copied!');
      setTimeout(() => setCopiedOrderId(''), 2000);
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  const handleSelectSite = (orderId) => {
    setSelectedOrderId(String(orderId));
    setActiveView('overview');
    setSidebarOpen(false);
  };

  const planFeatures = (activeTemplate?.included_features || []).slice(0, 4);

  return (
    <div className="db-shell">
      <div className="db-mobile-subbar">
        <button
          type="button"
          className="db-mobile-sites-btn"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={16} />
          <span>My Sites &amp; Orders</span>
          {pendingCount > 0 && <span className="db-nav-badge">{pendingCount}</span>}
        </button>
        <Link to="/business-form?new=1" className="db-mobile-new-btn">
          <Plus size={14} />
          <span>New site</span>
        </Link>
      </div>

      {sidebarOpen && (
        <div
          className="db-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`db-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="db-sidebar-mobile-head">
          <span>Workspace</span>
          <button
            type="button"
            className="db-sidebar-close"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="db-sites-section">
          <div className="db-sites-label">My Sites</div>
          <div className="db-sites-list">
            {paidOrders.length > 0 ? (
              paidOrders.map((ord) => {
                const name =
                  ord.site_snapshot?.company_name ||
                  ord.website_id?.company_name ||
                  ord.tier_name;
                const isSelected =
                  activeView === 'overview' &&
                  activeOrder &&
                  String(activeOrder._id) === String(ord._id);
                return (
                  <button
                    key={ord._id}
                    type="button"
                    className={`db-site-item ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectSite(ord._id)}
                    title={`${name} (${ord.tier_name})`}
                  >
                    <span className="db-site-dot is-live" />
                    <span className="db-site-text">
                      <span className="db-site-name">{name}</span>
                      <span className="db-site-plan">{ord.tier_name}</span>
                    </span>
                  </button>
                );
              })
            ) : activeSite ? (
              <button
                type="button"
                className={`db-site-item ${activeView === 'overview' ? 'active' : ''}`}
                onClick={() => {
                  setActiveView('overview');
                  setSidebarOpen(false);
                }}
              >
                <span className={`db-site-dot ${isLive ? 'is-live' : 'is-draft'}`} />
                <span className="db-site-text">
                  <span className="db-site-name">{activeSite.company_name}</span>
                  <span className="db-site-plan">{isLive ? 'Live' : 'Draft'}</span>
                </span>
              </button>
            ) : (
              <div className="db-sites-empty">No websites yet</div>
            )}
          </div>
        </div>

        <div className="db-sidebar-orders">
          <div className="db-sites-label">Billing</div>
          <button
            type="button"
            className={`db-nav-item ${activeView === 'orders' ? 'active' : ''}`}
            onClick={() => {
              setActiveView('orders');
              setSidebarOpen(false);
            }}
          >
            <Receipt size={17} />
            <span>Orders &amp; Receipts</span>
            {pendingCount > 0 && (
              <span className="db-nav-badge">{pendingCount}</span>
            )}
          </button>
        </div>
      </aside>

      <div className="db-workspace">
        {loading ? (
          <div className="db-loading">
            <div className="spinner spinner-dark" />
            <span>Loading your workspace...</span>
          </div>
        ) : (
          <>
            <header className="db-topbar">
              <div className="db-topbar-left">
                <div className="db-breadcrumb">
                  <span>Sites</span>
                  <span>/</span>
                  <strong>
                    {activeView === 'orders'
                      ? 'Orders & Receipts'
                      : activeSite?.company_name || 'Workspace'}
                  </strong>
                </div>

                {activeView === 'overview' && activeSite ? (
                  <div className="db-title-bar">
                    <h1 className="db-site-heading">{activeSite.company_name}</h1>
                    <span className={`db-status-badge ${isLive ? 'is-live' : 'is-draft'}`}>
                      <span className="db-status-dot" />
                      {isLive ? 'Live' : 'Draft'}
                    </span>

                    {isLive && activeSlug && (
                      <div className="db-url-group">
                        <a
                          href={`/site/${activeSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="db-url-pill"
                          title={liveUrl}
                        >
                          <Globe size={13} />
                          <span>{displayUrl}</span>
                        </a>
                        <button
                          type="button"
                          className="db-copy-btn"
                          onClick={copyLiveLink}
                        >
                          {copied ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                        <a
                          href={`/site/${activeSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="db-open-btn"
                        >
                          <ExternalLink size={13} />
                          <span>Open</span>
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="db-title-bar">
                    <h1 className="db-site-heading">
                      {activeView === 'orders' ? 'Orders & Receipts' : 'Your Website'}
                    </h1>
                  </div>
                )}
              </div>

              <div className="db-topbar-right">
                <Link to="/business-form?new=1" className="db-new-site-btn">
                  <Plus size={15} />
                  <span>New site</span>
                </Link>
              </div>
            </header>

            {activeView === 'orders' ? (
              <div className="db-orders-content">
                <div className="orders-shell">
                  <div className="orders-header">
                    <div>
                      <h3 className="orders-title">Orders &amp; receipts</h3>
                      {orders.length > 0 ? (
                        <p className="orders-subtitle">
                          {paidOrders.length} live {paidOrders.length === 1 ? 'site' : 'sites'}
                          {pendingCount > 0 ? ` · ${pendingCount} pending` : ''}
                          {totalPaidAmount > 0 ? ` · ${formatINR(totalPaidAmount).replace('/-', '')} total paid` : ''}
                        </p>
                      ) : (
                        <p className="orders-subtitle">
                          Your payment receipts and published site URLs appear here.
                        </p>
                      )}
                    </div>

                    {orders.length > 0 && (
                      <div className="orders-filter-bar" role="tablist" aria-label="Filter orders">
                        {[
                          { id: 'all', label: 'All', count: orders.length },
                          { id: 'paid', label: 'Paid', count: orders.filter((o) => o.payment_status === 'paid').length },
                          { id: 'pending', label: 'Pending', count: pendingCount },
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={orderFilter === tab.id}
                            className={`orders-filter-pill ${orderFilter === tab.id ? 'active' : ''}`}
                            onClick={() => setOrderFilter(tab.id)}
                          >
                            <span>{tab.label}</span>
                            <span className="orders-filter-count">{tab.count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {orders.length === 0 ? (
                    <div className="orders-empty">
                      No payment records yet. Select a template plan to complete checkout and publish your first live website.
                    </div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="orders-empty">No orders match this filter.</div>
                  ) : (
                    <div className="orders-list">
                      {filteredOrders.map((ord) => {
                        const isPaid = ord.payment_status === 'paid' && Boolean(ord.generated_slug);
                        const isSelected = isPaid && activeOrder && String(activeOrder._id) === String(ord._id);
                        const isCopied = copiedOrderId === ord._id;
                        const orderBusinessName =
                          ord.site_snapshot?.company_name || ord.website_id?.company_name || 'Untitled site';
                        const orderIndustryKey = ord.site_snapshot?.industry || ord.industry_key;
                        const indMeta = getIndustryMeta(orderIndustryKey);
                        const methodMeta = getPaymentMethodMeta(ord.payment_method);
                        const MethodIcon = methodMeta.Icon;
                        const dateLabel = formatSavedDate(ord.created_at);
                        const statusClass =
                          ord.payment_status === 'paid'
                            ? 'is-paid'
                            : ord.payment_status === 'pending'
                            ? 'is-pending'
                            : 'is-failed';

                        return (
                          <div
                            key={ord._id}
                            className={`order-row ${statusClass} ${isSelected ? 'is-selected' : ''}`}
                          >
                            <div className="order-row-left">
                              <span
                                className="order-avatar"
                                style={{ background: indMeta.style.bg, color: indMeta.style.color }}
                              >
                                <DynamicIcon name={indMeta.icon} size={18} />
                              </span>
                              <div className="order-identity">
                                <div className="order-name-line">
                                  <span className="order-business-name">{orderBusinessName}</span>
                                  <span className="order-plan-tag">{ord.tier_name}</span>
                                  {isSelected && <span className="order-viewing-tag">Viewing</span>}
                                </div>
                                <div className="order-meta-line">
                                  <span>{indMeta.label}</span>
                                  <span className="order-meta-sep">•</span>
                                  <span className="order-method-inline">
                                    <MethodIcon size={12} />
                                    {methodMeta.label}
                                  </span>
                                  {dateLabel && (
                                    <>
                                      <span className="order-meta-sep">•</span>
                                      <span>{dateLabel}</span>
                                    </>
                                  )}
                                  <span className="order-meta-sep">•</span>
                                  <span className="order-receipt-code">{ord.transaction_ref}</span>
                                </div>
                                {isPaid && (
                                  <a
                                    href={`/site/${ord.generated_slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="order-url-chip"
                                    title={`${window.location.origin}/site/${ord.generated_slug}`}
                                  >
                                    <span className="order-url-dot" />
                                    <span className="order-url-text">/site/{ord.generated_slug}</span>
                                    <ExternalLink size={11} style={{ flexShrink: 0 }} />
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="order-row-right">
                              <div className="order-price-block">
                                <span className="order-amount">{formatINR(ord.amount).replace('/-', '')}</span>
                                <span className={`order-status-pill ${statusClass}`}>
                                  <span className="order-status-dot" />
                                  {ord.payment_status}
                                </span>
                              </div>

                              {isPaid ? (
                                <div className="order-actions">
                                  <button
                                    type="button"
                                    className="order-icon-btn"
                                    onClick={() => handleSelectSite(ord._id)}
                                    title="Open in workspace preview"
                                  >
                                    <Eye size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className={`order-icon-btn ${isCopied ? 'is-copied' : ''}`}
                                    onClick={() => copyOrderLink(ord._id, ord.generated_slug)}
                                    title={isCopied ? 'Copied' : 'Copy live link'}
                                  >
                                    {isCopied ? <Check size={14} /> : <Copy size={14} />}
                                  </button>
                                  <Link
                                    to={`/business-form?order=${ord._id}&plan=${ord.tier_key}`}
                                    className="order-edit-btn"
                                  >
                                    <FileEdit size={13} />
                                    Edit
                                  </Link>
                                </div>
                              ) : (
                                <div className="order-actions">
                                  <Link to="/templates" className="order-retry-btn">
                                    Retry
                                  </Link>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : !activeSite ? (
              <div className="db-empty-state">
                <div className="db-empty-card">
                  <div className="db-empty-icon">
                    <Sparkles size={24} />
                  </div>
                  <h2>Create your first business website</h2>
                  <p>
                    Add your business details, pick an industry template, customize colors and layout, and publish on your own unique URL.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <Link to="/business-form" className="btn btn-primary btn-lg">
                      <PlusCircle size={17} />
                      Fill Business Details
                    </Link>
                    <Link to="/templates" className="btn btn-secondary btn-lg">
                      <Palette size={17} />
                      Browse Templates
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="db-content-grid">
                <section className="db-preview-col">
                  <div className="db-preview-toolbar">
                    <div className="db-viewport-switch">
                      <button
                        type="button"
                        className={`db-vp-btn ${viewport === 'desktop' ? 'active' : ''}`}
                        onClick={() => setViewport('desktop')}
                      >
                        <Monitor size={14} />
                        <span>Desktop</span>
                      </button>
                      <button
                        type="button"
                        className={`db-vp-btn ${viewport === 'mobile' ? 'active' : ''}`}
                        onClick={() => setViewport('mobile')}
                      >
                        <Smartphone size={14} />
                        <span>Mobile</span>
                      </button>
                    </div>

                    <div className="db-toolbar-right">
                      {lastSaved && (
                        <span className="db-updated-text">Updated {lastSaved}</span>
                      )}
                      <button
                        type="button"
                        className="db-refresh-btn"
                        onClick={() => loadDashboard(true)}
                      >
                        <RefreshCw size={13} />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>

                  {viewport === 'desktop' ? (
                    <div className="db-browser-frame">
                      <div className="db-browser-chrome">
                        <div className="db-browser-dots">
                          <span style={{ background: '#fb7185' }} />
                          <span style={{ background: '#fbbf24' }} />
                          <span style={{ background: '#34d399' }} />
                        </div>
                        <div className="db-browser-url">
                          {isLive && displayUrl ? displayUrl : 'Draft preview'}
                        </div>
                        <div style={{ width: 32 }} />
                      </div>
                      <div className="db-browser-body">
                        {mergedTheme ? (
                          <ScaledDesktopPreview refreshKey={refreshKey}>
                            <SiteRenderer
                              key={`${activeOrder?._id || 'draft'}-${refreshKey}`}
                              site={activeSite}
                              theme={mergedTheme}
                              tierKey={activeTierKey}
                              isPreview
                            />
                          </ScaledDesktopPreview>
                        ) : (
                          <div className="db-preview-loading">Loading preview...</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="db-mobile-preview-stage">
                      <div className="phone-frame">
                        <div className="phone-frame-screen site-mobile-force">
                          {mergedTheme ? (
                            <SiteRenderer
                              key={`m-${activeOrder?._id || 'draft'}-${refreshKey}`}
                              site={activeSite}
                              theme={mergedTheme}
                              tierKey={activeTierKey}
                              isPreview
                            />
                          ) : (
                            <div className="db-preview-loading">Loading preview...</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                <aside className="db-overview-aside">
                  <h2 className="db-aside-heading">Site Overview</h2>

                  <div className="db-aside-card">
                    <div className="db-plan-header">
                      <div className="db-plan-title">
                        {activeTierName} Plan
                        {activePlanPrice > 0 && (
                          <span className="db-plan-price">
                            {' · '}
                            {formatINR(activePlanPrice).replace('/-', '')}
                          </span>
                        )}
                      </div>
                      <div className="db-plan-sub">
                        {isLive ? 'One-time payment' : 'Draft — publish anytime'}
                      </div>
                    </div>
                    {planFeatures.length > 0 && (
                      <ul className="db-plan-features">
                        {planFeatures.map((feat) => (
                          <li key={feat}>
                            <Check size={13} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {!isLive && (
                      <Link to="/templates" className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 12 }}>
                        Choose template &amp; publish
                      </Link>
                    )}
                  </div>

                  <div className="db-aside-card">
                    <div className="db-theme-row">
                      {activeTheme?.banner_image_url ? (
                        <img
                          src={activeTheme.banner_image_url}
                          alt={getIndustryLabel(activeIndustry)}
                          className="db-theme-thumb"
                        />
                      ) : (
                        <div
                          className="db-theme-thumb db-theme-thumb-fallback"
                          style={{ background: activeTheme?.hero_gradient || '#0f1f3d' }}
                        >
                          <DynamicIcon name={getIndustryMeta(activeIndustry).icon} size={18} />
                        </div>
                      )}
                      <div>
                        <div className="db-theme-name">{getIndustryLabel(activeIndustry)}</div>
                        <div className="db-theme-state">
                          <span className={`db-status-dot ${isLive ? 'is-live' : 'is-draft'}`} />
                          {isLive ? 'Active' : 'Draft'}
                        </div>
                      </div>
                    </div>
                    <Link to={editLink} className="db-edit-details-btn">
                      <FileEdit size={14} />
                      <span>Edit Details</span>
                    </Link>
                  </div>

                  <div className="db-aside-card db-summary-card">
                    <div className="db-summary-row">
                      <span>Profile completion</span>
                      <strong>{completedSections}/6</strong>
                    </div>
                    <div className="db-progress-track">
                      <div className="db-progress-fill" style={{ width: `${completionPct}%` }} />
                    </div>
                    <div className="db-summary-divider" />
                    <div className="db-summary-row">
                      <span>Live websites</span>
                      <strong>{paidOrders.length}</strong>
                    </div>
                    <div className="db-summary-row">
                      <span>Template tier</span>
                      <strong>{activeTierName}</strong>
                    </div>
                  </div>

                  {pendingCount > 0 && (
                    <div className="db-pending-card">
                      <div className="db-pending-top">
                        <AlertTriangle size={15} />
                        <span>
                          {pendingCount} pending {pendingCount === 1 ? 'order' : 'orders'}
                          {pendingTotal > 0 ? ` · ${formatINR(pendingTotal).replace('/-', '')}` : ''}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="db-pending-link"
                        onClick={() => setActiveView('orders')}
                      >
                        Review Orders &amp; Receipts
                      </button>
                    </div>
                  )}
                </aside>
              </div>
            )}
          </>
        )}
      </div>

      <Toast toast={toast} />
    </div>
  );
}
