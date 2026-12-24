import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Copy,
  Check,
  PlusCircle,
  Sparkles,
  FileEdit,
  Palette,
  Eye,
  Landmark,
  CreditCard,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { getMyWebsites } from '../api/website/websiteApi';
import { getOrders } from '../api/orders/ordersApi';
import { getIndustryTheme } from '../api/themes/themesApi';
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

export default function DashboardPage() {
  const [website, setWebsite] = useState(null);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [activeTheme, setActiveTheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    Promise.all([getMyWebsites(), getOrders()])
      .then(([webRes, ordRes]) => {
        const w = webRes.website || null;
        const allOrders = ordRes.orders || [];
        setWebsite(w);
        setOrders(allOrders);
        const firstPaid = allOrders.find((o) => o.payment_status === 'paid' && o.generated_slug);
        if (firstPaid) {
          setSelectedOrderId(String(firstPaid._id));
        }
      })
      .catch((err) => {
        showToast(err.message || 'Could not load dashboard data.', 'error');
      })
      .finally(() => setLoading(false));
  }, []);

  const paidOrders = useMemo(
    () => orders.filter((o) => o.payment_status === 'paid' && Boolean(o.generated_slug)),
    [orders]
  );

  const pendingCount = useMemo(
    () => orders.filter((o) => o.payment_status === 'pending').length,
    [orders]
  );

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
  const activeTierKey = activeOrder?.tier_key || activeSite?.selected_tier || 'basic';
  const activeTierName =
    activeOrder?.tier_name ||
    (activeTierKey ? `${activeTierKey.charAt(0).toUpperCase()}${activeTierKey.slice(1)}` : 'Basic');
  const activeSlug = activeOrder?.generated_slug || (website?.is_published ? website.slug : '');
  const isLive = Boolean(activeOrder || website?.is_published);
  const liveUrl = activeSlug ? `${window.location.origin}/site/${activeSlug}` : '';
  const displayUrl = activeSlug ? `${window.location.host}/site/${activeSlug}` : '';
  const lastSaved = formatSavedDate(activeOrder?.updated_at || activeOrder?.created_at || website?.updated_at);
  const editLink = activeOrder
    ? `/business-form?order=${activeOrder._id}&plan=${activeOrder.tier_key}`
    : '/business-form';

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
  }, [activeIndustry, activeSite]);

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

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 40 }}>
          <div className="spinner spinner-dark" />
          <span>Loading your website...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {!activeSite ? (
          <div className="card card-pad" style={{ textAlign: 'center', padding: '64px 24px' }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 12,
                background: '#f1f3f5',
                border: '1px solid #e5e8ec',
                color: '#3b76b0',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Sparkles size={24} />
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', margin: '0 0 8px', fontSize: 28, fontWeight: 700, letterSpacing: '-0.025em' }}>
              Create your first business website
            </h1>
            <p style={{ margin: '0 auto 24px', maxWidth: 460, color: '#5f6672', fontSize: 15 }}>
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
        ) : (
          <>
            <div className="dash-title-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <h1 className="dash-site-title">
                  {activeSite.company_name}
                </h1>
                <span className={`badge ${isLive ? 'badge-success' : 'badge-warning'}`}>
                  {isLive ? 'Live' : 'Draft'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {paidOrders.length > 1 && (
                  <select
                    className="select"
                    aria-label="Switch live website"
                    style={{ width: 'auto', minWidth: 220, height: 38, padding: '6px 12px', fontSize: 13 }}
                    value={String(activeOrder?._id || '')}
                    onChange={(e) => setSelectedOrderId(e.target.value)}
                  >
                    {paidOrders.map((ord) => {
                      const name = ord.site_snapshot?.company_name || ord.website_id?.company_name || ord.tier_name;
                      return (
                        <option key={ord._id} value={String(ord._id)}>
                          {name} ({ord.tier_name})
                        </option>
                      );
                    })}
                  </select>
                )}
                <Link to="/business-form?new=1" className="btn btn-secondary btn-sm">
                  <PlusCircle size={14} /> New site
                </Link>
              </div>
            </div>

            <div className="dash-hero-grid">
              <div className="dash-info-card">
                <div className="dash-info-block">
                  <h2 className="dash-block-title">Your link</h2>
                  {isLive && activeSlug ? (
                    <>
                      <a
                        href={`/site/${activeSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dash-link-url"
                      >
                        {displayUrl}
                      </a>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-copy-soft btn-sm" onClick={copyLiveLink}>
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                          {copied ? 'Copied' : 'Copy link'}
                        </button>
                        <a
                          href={`/site/${activeSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dash-open-inline"
                        >
                          <ExternalLink size={14} />
                          Open
                        </a>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="dash-block-text">
                        Select a plan to publish your unique live website link.
                      </p>
                      <Link to="/templates" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
                        Choose template
                      </Link>
                    </>
                  )}
                </div>

                <div className="dash-info-block">
                  <h2 className="dash-block-title">Your details</h2>
                  <p className="dash-block-text">
                    Changes appear on your live website as soon as you save.{lastSaved ? ` Last saved ${lastSaved}.` : ''}
                  </p>
                  <div style={{ marginTop: 14 }}>
                    <Link to={editLink} className="btn btn-primary btn-sm">
                      Edit details
                    </Link>
                  </div>
                </div>

                <div className="dash-info-block" style={{ paddingBottom: 0 }}>
                  <h2 className="dash-block-title">{activeTierName} template</h2>
                  <p className="dash-block-text">
                    {getIndustryLabel(activeIndustry)} theme.
                  </p>
                  <Link
                    to="/templates"
                    style={{
                      display: 'inline-block',
                      marginTop: 8,
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#3b76b0',
                    }}
                  >
                    Browse templates &amp; plans
                  </Link>
                </div>
              </div>

              <div className="dash-preview-card">
                {mergedTheme ? (
                  <a
                    href={isLive && activeSlug ? `/site/${activeSlug}` : undefined}
                    target={isLive && activeSlug ? '_blank' : undefined}
                    rel={isLive && activeSlug ? 'noopener noreferrer' : undefined}
                    className="dash-preview-link"
                    title={isLive && activeSlug ? `Open /site/${activeSlug}` : 'Website preview'}
                  >
                    <div className="dash-preview-scale">
                      <SiteRenderer site={activeSite} theme={mergedTheme} tierKey={activeTierKey} isPreview />
                    </div>
                  </a>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#5f6672', fontSize: 14 }}>
                    Loading preview...
                  </div>
                )}
              </div>
            </div>
          </>
        )}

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
                <p className="orders-subtitle">Your payment receipts and published site URLs appear here.</p>
              )}
            </div>

            {orders.length > 0 && (
              <div className="orders-filter-bar" role="tablist" aria-label="Filter orders">
                {[
                  { id: 'all', label: 'All', count: orders.length },
                  { id: 'paid', label: 'Paid', count: orders.filter((o) => o.payment_status === 'paid').length },
                  { id: 'pending', label: 'Pending', count: orders.filter((o) => o.payment_status !== 'paid').length },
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
            <div className="orders-empty">
              No orders match this filter.
            </div>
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
                          {!isSelected && (
                            <button
                              type="button"
                              className="order-icon-btn"
                              onClick={() => {
                                setSelectedOrderId(String(ord._id));
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              title="Show in preview above"
                            >
                              <Eye size={14} />
                            </button>
                          )}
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

      <Toast toast={toast} />
    </div>
  );
}
