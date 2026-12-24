import React, { useState } from 'react';
import { Monitor, Tablet, Smartphone, X, Check } from 'lucide-react';
import SiteRenderer from './templates/SiteRenderer';
import { formatINR } from '../utils/media';

const VIEWPORTS = {
  desktop: '100%',
  tablet: '768px',
  mobile: '390px',
};

export default function TemplatePreviewModal({ open, onClose, site, theme, template, onSelect }) {
  const [viewport, setViewport] = useState('desktop');

  if (!open || !template || !site || !theme) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel modal-panel-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1.08rem' }}>
              Live Preview: {template.tier_name} ({formatINR(template.price)})
            </h3>
            <span
              className="badge"
              style={{
                background: `${theme.primary_color}18`,
                color: theme.primary_color,
              }}
            >
              {theme.industry_label}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', gap: 4, background: '#f1f5f9', padding: 4, borderRadius: 10 }}>
              <button
                type="button"
                className={`btn btn-sm ${viewport === 'desktop' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setViewport('desktop')}
                title="Desktop"
              >
                <Monitor size={15} />
              </button>
              <button
                type="button"
                className={`btn btn-sm ${viewport === 'tablet' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setViewport('tablet')}
                title="Tablet"
              >
                <Tablet size={15} />
              </button>
              <button
                type="button"
                className={`btn btn-sm ${viewport === 'mobile' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setViewport('mobile')}
                title="Mobile"
              >
                <Smartphone size={15} />
              </button>
            </div>

            {onSelect && (
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => {
                  onClose();
                  onSelect(template);
                }}
              >
                <Check size={15} />
                Select &amp; Pay
              </button>
            )}

            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close preview">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ background: '#e2e8f0', padding: viewport === 'mobile' ? 14 : 20 }}>
          <div
            className={`preview-viewport ${
              viewport === 'mobile'
                ? 'site-mobile-force'
                : viewport === 'tablet'
                ? 'site-tablet-force'
                : ''
            }`}
            style={{ width: VIEWPORTS[viewport], maxWidth: '100%' }}
          >
            <SiteRenderer site={site} theme={theme} tierKey={template.tier_key} isPreview />
          </div>
        </div>
      </div>
    </div>
  );
}
