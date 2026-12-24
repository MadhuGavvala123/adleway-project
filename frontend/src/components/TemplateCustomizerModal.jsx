import React, { useEffect, useState } from 'react';
import { X, RotateCcw, Monitor, Smartphone, Palette, Layout, Check, CreditCard } from 'lucide-react';
import SiteRenderer from './templates/SiteRenderer';
import {
  COLOR_PRESETS,
  HERO_LAYOUT_OPTIONS,
  CARD_RADIUS_OPTIONS,
  HEADING_FONT_OPTIONS,
  DEFAULT_HERO_LAYOUT_BY_TIER,
  mergeThemeOverrides,
} from '../utils/themeMerge';
import { formatINR } from '../utils/media';

const COLOR_FIELDS = [
  { key: 'primary_color', label: 'Primary Brand' },
  { key: 'secondary_color', label: 'Dark / Secondary' },
  { key: 'accent_color', label: 'Accent Highlight' },
  { key: 'surface_color', label: 'Light Surface' },
];

export default function TemplateCustomizerModal({
  open,
  onClose,
  site,
  baseTheme,
  template,
  initialOverrides,
  onSave,
  onSelectAndPay,
}) {
  const [draft, setDraft] = useState({});
  const [viewport, setViewport] = useState('desktop');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && template) {
      setDraft(initialOverrides && typeof initialOverrides === 'object' ? { ...initialOverrides } : {});
      setViewport('desktop');
    }
  }, [open, template, initialOverrides]);

  if (!open || !template || !site || !baseTheme) return null;

  const mergedTheme = mergeThemeOverrides(baseTheme, draft);
  const currentHeroLayout = draft.hero_layout || DEFAULT_HERO_LAYOUT_BY_TIER[template.tier_key] || 'split';
  const currentCardRadius = draft.card_radius || baseTheme.tier_styles?.[template.tier_key]?.card_radius || '14px';
  const currentFont = draft.heading_font || baseTheme.heading_font || "'DM Sans', sans-serif";

  const updateKey = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (preset) => {
    setDraft((prev) => ({
      ...prev,
      primary_color: preset.primary_color,
      secondary_color: preset.secondary_color,
      accent_color: preset.accent_color,
      surface_color: preset.surface_color,
    }));
  };

  const handleReset = () => {
    setDraft({});
  };

  const handleSave = async () => {
    if (!onSave) {
      onClose();
      return;
    }
    setSaving(true);
    try {
      await onSave(template.tier_key, draft);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleSelectPay = async () => {
    if (onSave) {
      setSaving(true);
      try {
        await onSave(template.tier_key, draft, { silent: true });
      } finally {
        setSaving(false);
      }
    }
    onClose();
    if (onSelectAndPay) {
      onSelectAndPay(template, draft);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel customizer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="customizer-icon-pill">
              <Palette size={16} />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                Customize {template.tier_name} ({formatINR(template.price)})
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: '#5a5a5a' }}>
                Changes preview instantly and apply exclusively to this template.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', gap: 4, background: '#f1f5f9', padding: 4, borderRadius: 10 }}>
              <button
                type="button"
                className={`btn btn-sm ${viewport === 'desktop' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setViewport('desktop')}
                title="Desktop preview"
              >
                <Monitor size={14} />
              </button>
              <button
                type="button"
                className={`btn btn-sm ${viewport === 'mobile' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setViewport('mobile')}
                title="Mobile preview"
              >
                <Smartphone size={14} />
              </button>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close customizer">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="customizer-body">
          <aside className="customizer-sidebar">
            <div className="customizer-section">
              <div className="customizer-section-title">
                <Palette size={14} />
                Quick Color Palettes
              </div>
              <div className="customizer-presets-grid">
                {COLOR_PRESETS.map((preset) => {
                  const active =
                    draft.primary_color === preset.primary_color &&
                    draft.accent_color === preset.accent_color;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      className={`preset-chip ${active ? 'active' : ''}`}
                      onClick={() => applyPreset(preset)}
                    >
                      <span style={{ display: 'inline-flex', gap: 3 }}>
                        {[preset.primary_color, preset.secondary_color, preset.accent_color].map((hex) => (
                          <span
                            key={hex}
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: 999,
                              background: hex,
                              border: '1px solid rgba(0,0,0,0.08)',
                            }}
                          />
                        ))}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="customizer-section">
              <div className="customizer-section-title">Custom Colors</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {COLOR_FIELDS.map((field) => {
                  const currentValue = mergedTheme[field.key] || '#166aea';
                  return (
                    <label key={field.key} className="color-picker-tile">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(currentValue) ? currentValue : '#166aea'}
                        onChange={(e) => updateKey(field.key, e.target.value)}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 11, color: '#5a5a5a', fontWeight: 500 }}>{field.label}</div>
                        <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: '#080808' }}>
                          {currentValue.toUpperCase()}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="customizer-section">
              <div className="customizer-section-title">
                <Layout size={14} />
                Hero Layout
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {HERO_LAYOUT_OPTIONS.map((opt) => {
                  const active = currentHeroLayout === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      className={`layout-option-btn ${active ? 'active' : ''}`}
                      onClick={() => updateKey('hero_layout', opt.key)}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#080808' }}>{opt.label}</div>
                        <div style={{ fontSize: 11, color: '#5a5a5a' }}>{opt.description}</div>
                      </div>
                      {active && <Check size={15} color="#166aea" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="customizer-section">
              <div className="customizer-section-title">Card Corners</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {CARD_RADIUS_OPTIONS.map((opt) => {
                  const active = currentCardRadius === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      className={`radius-chip ${active ? 'active' : ''}`}
                      onClick={() => updateKey('card_radius', opt.key)}
                    >
                      <span
                        style={{
                          width: 22,
                          height: 14,
                          border: `2px solid ${active ? '#166aea' : '#64748b'}`,
                          borderRadius: opt.preview,
                          display: 'inline-block',
                        }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="customizer-section" style={{ borderBottom: 0 }}>
              <label className="customizer-section-title" htmlFor="custom-heading-font">
                Heading Font
              </label>
              <select
                id="custom-heading-font"
                className="select"
                style={{ fontSize: 13, height: 40 }}
                value={currentFont}
                onChange={(e) => updateKey('heading_font', e.target.value)}
              >
                {HEADING_FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          <div className="customizer-preview-pane">
            <div
              className={`wx-mockup-card ${viewport === 'mobile' ? 'site-mobile-force' : ''}`}
              style={{ width: viewport === 'mobile' ? 390 : '100%', maxWidth: '100%', margin: '0 auto', transition: 'width 0.25s ease' }}
            >
              <div className="wx-mockup-chrome">
                <div className="wx-mockup-dots">
                  <span className="wx-mockup-dot" style={{ background: '#f87171' }} />
                  <span className="wx-mockup-dot" style={{ background: '#fbbf24' }} />
                  <span className="wx-mockup-dot" style={{ background: '#34d399' }} />
                </div>
                <div className="wx-mockup-url">
                  {window.location.host}/site/{site.slug || 'preview'}
                </div>
              </div>
              <div className="customizer-preview-scroll">
                <SiteRenderer site={site} theme={mergedTheme} tierKey={template.tier_key} isPreview />
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset} disabled={saving}>
            <RotateCcw size={14} /> Reset to Default
          </button>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Style'}
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSelectPay} disabled={saving}>
              <CreditCard size={15} />
              Select &amp; Pay {formatINR(template.price)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
