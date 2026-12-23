import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileEdit,
  Palette,
  ExternalLink,
  Copy,
  Check,
  PlusCircle,
  Receipt,
  Globe,
  CheckCircle2,
  Clock,
  Sparkles,
  UserCheck,
  PenTool,
  LayoutGrid,
  CreditCard,
} from 'lucide-react';
import { getMyWebsites } from '../api/website/websiteApi';
import { getOrders } from '../api/orders/ordersApi';
import { getIndustries } from '../api/themes/themesApi';
import { useAuth } from '../context/AuthContext';
import { formatINR, resolveMediaUrl } from '../utils/media';
import { DynamicIcon, INDUSTRY_OPTIONS } from '../utils/industryIcons';
import Toast from '../components/Toast';

function getIndustryLabel(key) {
  const found = INDUSTRY_OPTIONS.find((i) => i.key === key);
  return found ? found.label : key;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [website, setWebsite] = useState(null);
  const [orders, setOrders] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    Promise.allSettled([getMyWebsites(), getOrders(), getIndustries()])
      .then(([webRes, ordRes, indRes]) => {
        if (webRes.status === 'fulfilled') {
          setWebsite(webRes.value?.website || null);
        }
        if (ordRes.status === 'fulfilled') {
          setOrders(ordRes.value?.orders || []);
        }
        if (indRes.status === 'fulfilled') {
          setIndustries(indRes.value?.themes || []);
        }
        if (
          webRes.status === 'rejected' &&
          ordRes.status === 'rejected' &&
          indRes.status === 'rejected'
        ) {
          showToast('Could not load dashboard data. Please check backend connection.', 'error');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const liveUrl = website?.slug ? `${window.location.origin}/site/${website.slug}` : '';

  const copyLiveLink = async () => {
    if (!liveUrl) return;
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      showToast('Live website link copied to clipboard!');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Could not copy automatically. Please select and copy the URL.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 40 }}>
          <div className="spinner spinner-dark" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <span className="eyebrow" style={{ fontSize: 11 }}>Multi-Industry Website Builder</span>
            <h1 style={{ margin: '6px 0 4px', fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>
              Client Dashboard
            </h1>
            <p style={{ margin: 0, color: '#5a5a5a', fontSize: 14 }}>
              Welcome back, <strong>{user?.name}</strong>. Submit your business details and media, preview industry-themed templates, publish your custom URL, and edit live anytime.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/business-form" className="btn btn-primary">
              <FileEdit size={16} />
              {website ? 'Edit Details' : 'Fill Business Details'}
            </Link>
            {website && (
              <Link to="/templates" className="btn btn-accent">
                <Palette size={16} />
                {website.is_published ? 'View Templates & Plans' : 'Choose Template & Publish'}
              </Link>
            )}
          </div>
        </div>

        <div
          style={{
            background: 'linear-gradient(180deg, #f5f7fd 0%, #ffffff 100%)',
            border: '1px solid #e8e6e6',
            borderRadius: 20,
            padding: '36px 28px',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 28px' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '5px 14px',
                borderRadius: 50,
                background: '#edf3fe',
                color: '#101585',
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: 12,
              }}
            >
              How It Works
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                margin: '0 0 8px',
                fontSize: 'clamp(1.6rem, 3vw, 2.25rem)',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                lineHeight: 1.12,
                color: '#0f172a',
              }}
            >
              From sign-up to live custom URL in six steps
            </h2>
            <p style={{ margin: 0, color: '#4b5563', fontSize: 14.5 }}>
              Every step saves cleanly and keeps draft websites private until published.
            </p>
          </div>

          <div className="how-grid-6">
            {[
              {
                num: 'Step 01',
                title: 'Sign up & log in',
                desc: 'Access your private workspace and manage your business website securely.',
                icon: UserCheck,
                done: true,
                to: '/dashboard',
              },
              {
                num: 'Step 02',
                title: 'Business details',
                desc: 'Upload logo, leadership photo, gallery, and free Google Map location.',
                icon: PenTool,
                done: Boolean(website),
                to: '/business-form',
              },
              {
                num: 'Step 03',
                title: 'Industry templates',
                desc: 'Preview Basic, Standard, Professional, and Premium designs live.',
                icon: LayoutGrid,
                done: Boolean(website?.selected_tier),
                to: '/templates',
              },
              {
                num: 'Step 04',
                title: 'Razorpay checkout',
                desc: 'Complete secure payment using UPI, card, netbanking, or wallet.',
                icon: CreditCard,
                done: Boolean(website?.is_published),
                to: '/templates',
              },
              {
                num: 'Step 05',
                title: 'Unique live URL',
                desc: 'Instant collision-free public website link at /site/:slug.',
                icon: Globe,
                done: Boolean(website?.is_published && website?.slug),
                to: website?.slug ? `/site/${website.slug}` : '/templates',
                external: Boolean(website?.is_published && website?.slug),
              },
              {
                num: 'Step 06',
                title: 'Edit anytime',
                desc: 'Save updates from your dashboard and see them live right away.',
                icon: Sparkles,
                done: false,
                to: '/business-form',
              },
            ].map((item) => {
              const Icon = item.icon;
              const inner = (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="how-step-icon">
                      {item.done ? <Check size={18} /> : <Icon size={18} />}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                        color: item.done ? '#166aea' : '#6b7280',
                        fontWeight: 500,
                      }}
                    >
                      {item.num}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 16, color: '#0f172a', marginTop: 4 }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 13.5, color: '#4b5563', lineHeight: 1.5 }}>
                    {item.desc}
                  </div>
                </>
              );

              if (item.external) {
                return (
                  <a
                    key={item.num}
                    href={item.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`how-step-card ${item.done ? 'completed' : ''}`}
                  >
                    {inner}
                  </a>
                );
              }
              return (
                <Link
                  key={item.num}
                  to={item.to}
                  className={`how-step-card ${item.done ? 'completed' : ''}`}
                >
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>

        {!website ? (
          <div className="card card-pad" style={{ textAlign: 'center', padding: '56px 24px' }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 8,
                background: '#f0f0f0',
                border: '1px solid #d8d8d8',
                color: '#101585',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Sparkles size={28} />
            </div>
            <h2 style={{ margin: '0 0 8px' }}>No Business Website Yet</h2>
            <p style={{ margin: '0 auto 24px', maxWidth: 480, color: '#64748b' }}>
              Enter your company info, upload your logo and founder photo, add your services, stats, reviews, and location to launch your site.
            </p>
            <Link to="/business-form" className="btn btn-primary btn-lg">
              <PlusCircle size={18} />
              Fill Business Details Form
            </Link>
          </div>
        ) : (
          <div className="card card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 18 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                {website.logo_url ? (
                  <img
                    src={resolveMediaUrl(website.logo_url)}
                    alt={website.company_name}
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 14,
                      objectFit: 'contain',
                      border: '1px solid #e2e8f0',
                      padding: 4,
                      background: '#fff',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 8,
                      background: '#080808',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: 22,
                    }}
                  >
                    {website.company_name?.[0]?.toUpperCase() || 'B'}
                  </div>
                )}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '1.35rem' }}>{website.company_name}</h2>
                    {website.is_published ? (
                      <span className="badge badge-success">LIVE</span>
                    ) : (
                      <span className="badge badge-warning">DRAFT</span>
                    )}
                    <span className="badge badge-slate">{getIndustryLabel(website.industry)}</span>
                  </div>
                  <p style={{ margin: '4px 0 0', color: '#475569', fontSize: '0.92rem' }}>{website.tagline}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/business-form" className="btn btn-secondary">
                  <FileEdit size={15} />
                  Edit Details
                </Link>
                <Link to="/templates" className="btn btn-primary">
                  <Palette size={15} />
                  {website.is_published ? 'Preview / Upgrade' : 'Select Template'}
                </Link>
              </div>
            </div>

            {website.is_published && website.slug && (
              <div
                style={{
                  marginTop: 20,
                  padding: 16,
                  borderRadius: 8,
                  background: '#eef4ff',
                  border: '1px solid #cfe0ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#101585', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Public Website Link
                  </div>
                  <a
                    href={`/site/${website.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontWeight: 600, fontSize: 15, color: '#101585', wordBreak: 'break-all', fontFamily: 'var(--font-mono)' }}
                  >
                    {liveUrl}
                  </a>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={copyLiveLink}>
                    {copied ? <Check size={14} color="#101585" /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy link'}
                  </button>
                  <a href={`/site/${website.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                    <ExternalLink size={14} />
                    Open live site
                  </a>
                </div>
              </div>
            )}

            <div
              style={{
                marginTop: 20,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 12,
              }}
            >
              {[
                { label: 'Services', value: website.services?.length || 0 },
                { label: 'Portfolio Items', value: website.portfolio?.length || 0 },
                { label: 'Gallery Photos', value: website.gallery_images?.length || 0 },
                { label: 'Client Reviews', value: website.reviews?.length || 0 },
                { label: 'Active Plan', value: website.selected_tier ? website.selected_tier.toUpperCase() : 'Not Selected' },
              ].map((m) => (
                <div key={m.label} style={{ background: '#f0f0f0', border: '1px solid #d8d8d8', borderRadius: 4, padding: 14 }}>
                  <div style={{ fontSize: 12, color: '#5a5a5a', fontWeight: 500 }}>{m.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2, color: '#080808' }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card card-pad">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Palette size={18} color="#101585" />
              <h3 style={{ margin: 0, fontSize: '1.08rem' }}>Industry Themes</h3>
            </div>
            <Link to={website ? '/templates' : '/business-form'} style={{ fontSize: 13, fontWeight: 500, color: '#166aea' }}>
              {website ? 'Preview Templates →' : 'Choose in Business Form →'}
            </Link>
          </div>
          {industries.length === 0 ? (
            <div className="wx-grid-4">
              {INDUSTRY_OPTIONS.map((opt) => {
                const isSelected = website?.industry === opt.key;
                return (
                  <Link
                    key={opt.key}
                    to="/business-form"
                    className="card card-hover"
                    style={{
                      padding: 18,
                      borderColor: isSelected ? '#166aea' : undefined,
                      borderWidth: isSelected ? 2 : 1,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <DynamicIcon name={opt.icon} size={22} style={{ color: '#101585' }} />
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#000000' }}>{opt.label}</div>
                    {isSelected && <span className="badge badge-success">Active</span>}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="wx-grid-4">
              {industries.map((ind) => {
                const isSelected = website?.industry === ind.industry_key;
                return (
                  <Link
                    key={ind.industry_key}
                    to="/business-form"
                    className="card card-hover"
                    style={{
                      overflow: 'hidden',
                      padding: 12,
                      borderColor: isSelected ? '#166aea' : undefined,
                      borderWidth: isSelected ? 2 : 1,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        height: 118,
                        borderRadius: '8.9px',
                        overflow: 'hidden',
                        position: 'relative',
                      }}
                    >
                      <img
                        src={ind.banner_image_url}
                        alt={ind.industry_label}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: `linear-gradient(180deg, transparent 20%, ${ind.secondary_color}cc 100%)`,
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          padding: 10,
                          color: '#ffffff',
                        }}
                      >
                        <DynamicIcon name={ind.icons?.primary} size={20} />
                        {isSelected && (
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: 20,
                              background: '#dff994',
                              color: '#000000',
                              fontSize: 11,
                              fontWeight: 600,
                            }}
                          >
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ padding: '0 2px' }}>
                      <div style={{ fontWeight: 600, fontSize: 14, color: '#000000' }}>
                        {ind.industry_label}
                      </div>
                      <div style={{ fontSize: 12, color: '#4b5563', marginTop: 2 }}>
                        {ind.font_style}
                      </div>
                      <div style={{ display: 'flex', gap: 5, marginTop: 8 }}>
                        {[ind.primary_color, ind.secondary_color, ind.accent_color].map((hex) => (
                          <span
                            key={hex}
                            title={hex}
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
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="card card-pad">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Receipt size={18} color="#080808" />
            <h3 style={{ margin: 0, fontSize: '1.08rem' }}>Orders &amp; Payment Receipts</h3>
          </div>
          {orders.length === 0 ? (
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
              No payment records yet. Select a template plan to complete checkout and publish your website.
            </p>
          ) : (
            <div className="table-scroll">
              <table className="matrix-table">
                <thead>
                  <tr>
                    <th>Receipt ID</th>
                    <th>Plan</th>
                    <th>Industry</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Live URL</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const activeOrderIds = new Set();
                    const seenWebsites = new Set();
                    for (const ord of orders) {
                      const siteKey = String(ord.website_id?._id || ord.website_id || ord.generated_slug || '');
                      if (ord.payment_status === 'paid' && ord.generated_slug && siteKey && !seenWebsites.has(siteKey)) {
                        seenWebsites.add(siteKey);
                        activeOrderIds.add(ord._id);
                      }
                    }
                    return orders.map((ord) => {
                      const isActiveOrder = activeOrderIds.has(ord._id);
                      const isPreviousPaid = ord.payment_status === 'paid' && !isActiveOrder;
                      return (
                        <tr key={ord._id}>
                          <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{ord.transaction_ref}</td>
                          <td>{ord.tier_name}</td>
                          <td>{getIndustryLabel(ord.industry_key)}</td>
                          <td><strong>{formatINR(ord.amount)}</strong></td>
                          <td style={{ textTransform: 'uppercase', fontSize: '0.8rem' }}>{ord.payment_method}</td>
                          <td>
                            <span
                              className={`badge ${
                                ord.payment_status === 'paid'
                                  ? 'badge-success'
                                  : ord.payment_status === 'pending'
                                  ? 'badge-warning'
                                  : 'badge-danger'
                              }`}
                            >
                              {ord.payment_status}
                            </span>
                          </td>
                          <td>
                            {isActiveOrder ? (
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                                <span className="badge badge-soft-blue">Active</span>
                                <Link to={`/site/${ord.generated_slug}`} style={{ color: '#166aea', fontWeight: 500, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                                  /site/{ord.generated_slug}
                                </Link>
                              </div>
                            ) : isPreviousPaid ? (
                              <span style={{ color: '#6b7280', fontSize: 12, fontWeight: 500 }}>
                                Previous plan
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}
