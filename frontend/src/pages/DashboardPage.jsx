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
} from 'lucide-react';
import { getMyWebsites } from '../api/website/websiteApi';
import { getOrders } from '../api/orders/ordersApi';
import { useAuth } from '../context/AuthContext';
import { formatINR, resolveMediaUrl } from '../utils/media';
import { INDUSTRY_OPTIONS } from '../utils/industryIcons';
import Toast from '../components/Toast';

function getIndustryLabel(key) {
  const found = INDUSTRY_OPTIONS.find((i) => i.key === key);
  return found ? found.label : key;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [website, setWebsite] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    Promise.all([getMyWebsites(), getOrders()])
      .then(([webRes, ordRes]) => {
        setWebsite(webRes.website || null);
        setOrders(ordRes.orders || []);
      })
      .catch((err) => {
        showToast(err.message || 'Could not load dashboard data.', 'error');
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
            <span className="eyebrow" style={{ fontSize: 11 }}>Dashboard</span>
            <h1 style={{ margin: '6px 0 4px', fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>
              Hello, {user?.name}
            </h1>
            <p style={{ margin: 0, color: '#5a5a5a', fontSize: 14 }}>
              Manage your business profile, choose a website plan, and update your live website anytime.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/business-form" className="btn btn-primary">
              <FileEdit size={16} />
              {website ? 'Edit Details' : 'Create Business Profile'}
            </Link>
            {website && (
              <Link to="/templates" className="btn btn-accent">
                <Palette size={16} />
                {website.is_published ? 'View / Upgrade Plan' : 'Choose Plan & Publish'}
              </Link>
            )}
          </div>
        </div>

        <div className="card card-pad">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CheckCircle2 size={20} color="#101585" />
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 700 }}>ACCOUNT</div>
                <div style={{ fontWeight: 700 }}>Active</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {website ? <CheckCircle2 size={20} color="#101585" /> : <Clock size={20} color="#5a5a5a" />}
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 700 }}>BUSINESS PROFILE</div>
                <div style={{ fontWeight: 700 }}>{website ? 'Saved' : 'Pending Details'}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {website?.is_published ? <CheckCircle2 size={20} color="#101585" /> : <Clock size={20} color="#5a5a5a" />}
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 700 }}>PLAN &amp; PAYMENT</div>
                <div style={{ fontWeight: 700 }}>
                  {website?.selected_tier ? `${website.selected_tier.toUpperCase()} Active` : 'Not Selected'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {website?.is_published ? <Globe size={20} color="#101585" /> : <Clock size={20} color="#5a5a5a" />}
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 700 }}>WEBSITE STATUS</div>
                <div style={{ fontWeight: 700 }}>{website?.is_published ? 'Live Online' : 'Ready to Publish'}</div>
              </div>
            </div>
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
