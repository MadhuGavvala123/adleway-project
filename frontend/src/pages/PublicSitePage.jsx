import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { getPublicSite } from '../api/public/publicApi';
import SiteRenderer from '../components/templates/SiteRenderer';

export default function PublicSitePage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getPublicSite(slug)
      .then((res) => {
        setData(res);
        if (res.site?.company_name) {
          document.title = `${res.site.company_name} — ${res.site.tagline || 'Official Website'}`;
        }
      })
      .catch((err) => {
        setError(err.message || 'This website is not published yet.');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, color: '#4b5563' }}>
        <div className="spinner spinner-dark" />
        <span>Loading website...</span>
      </div>
    );
  }

  if (error || !data?.site || !data?.theme) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'linear-gradient(180deg, #e7ecfa 0%, #ffffff 100%)' }}>
        <div className="card card-pad" style={{ maxWidth: 460, textAlign: 'center', padding: 36 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 50,
              background: '#fdf4a1',
              color: '#000000',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <Lock size={26} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', margin: '0 0 8px', fontSize: 28, fontWeight: 500, color: '#000000' }}>
            Not Published
          </h1>
          <p style={{ margin: '0 0 24px', color: '#4b5563', fontSize: 15, lineHeight: 1.55 }}>
            {error || 'This website has not been published yet or does not exist.'}
          </p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to SiteCraft
          </Link>
        </div>
      </div>
    );
  }

  return (
    <SiteRenderer
      site={data.site}
      theme={data.theme}
      tierKey={data.template?.tier_key || data.order_summary?.tier_key || data.site.selected_tier}
    />
  );
}
