export const HERO_LAYOUT_OPTIONS = [
  { key: 'centered', label: 'Centered', description: 'Clean centered headline & actions' },
  { key: 'split', label: 'Split', description: 'Text left, visual showcase right' },
  { key: 'full-bleed', label: 'Full Bleed', description: 'Full-width banner backdrop hero' },
];

export const CARD_RADIUS_OPTIONS = [
  { key: '6px', label: 'Sharp', preview: 4 },
  { key: '14px', label: 'Rounded', preview: 10 },
  { key: '24px', label: 'Soft', preview: 16 },
];

export const HEADING_FONT_OPTIONS = [
  { label: 'DM Sans (Clean Modern)', value: "'DM Sans', sans-serif" },
  { label: 'Space Grotesk (Tech Bold)', value: "'Space Grotesk', sans-serif" },
  { label: 'Playfair Display (Editorial Serif)', value: "'Playfair Display', Georgia, serif" },
  { label: 'Plus Jakarta Sans (Geometric)', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Inter (Minimal Sans)', value: "'Inter', sans-serif" },
];

export const COLOR_PRESETS = [
  {
    key: 'ocean',
    name: 'Ocean Slate',
    primary_color: '#0f766e',
    secondary_color: '#0c2d48',
    accent_color: '#14b8a6',
    surface_color: '#f0fdfa',
  },
  {
    key: 'cobalt',
    name: 'Cobalt Tech',
    primary_color: '#1d4ed8',
    secondary_color: '#0f172a',
    accent_color: '#06b6d4',
    surface_color: '#eff6ff',
  },
  {
    key: 'emerald',
    name: 'Forest Gold',
    primary_color: '#14532d',
    secondary_color: '#1c1917',
    accent_color: '#ca8a04',
    surface_color: '#f0fdf4',
  },
  {
    key: 'crimson',
    name: 'Bistro Amber',
    primary_color: '#881337',
    secondary_color: '#1c1917',
    accent_color: '#f59e0b',
    surface_color: '#fff7ed',
  },
  {
    key: 'violet',
    name: 'Royal Violet',
    primary_color: '#4338ca',
    secondary_color: '#111827',
    accent_color: '#a855f7',
    surface_color: '#f5f3ff',
  },
  {
    key: 'monochrome',
    name: 'Studio Ink',
    primary_color: '#111827',
    secondary_color: '#000000',
    accent_color: '#166aea',
    surface_color: '#f1f5f9',
  },
];

export const DEFAULT_HERO_LAYOUT_BY_TIER = {
  basic: 'centered',
  standard: 'split',
  professional: 'full-bleed',
  premium: 'split',
};

export function mergeThemeOverrides(baseTheme, overrides) {
  if (!baseTheme) return null;
  if (!overrides || typeof overrides !== 'object') return baseTheme;

  const allowedKeys = [
    'primary_color',
    'secondary_color',
    'accent_color',
    'surface_color',
    'heading_font',
    'body_font',
    'hero_layout',
    'card_radius',
  ];

  const merged = { ...baseTheme };
  let colorChanged = false;

  for (const key of allowedKeys) {
    if (overrides[key] && typeof overrides[key] === 'string') {
      merged[key] = overrides[key];
      if (key === 'primary_color' || key === 'secondary_color' || key === 'accent_color') {
        colorChanged = true;
      }
    }
  }

  if (colorChanged) {
    merged.hero_gradient = `linear-gradient(135deg, ${merged.secondary_color} 0%, ${merged.primary_color} 60%, ${merged.accent_color} 100%)`;
  }

  return merged;
}

export function hasActiveOverrides(overrides) {
  if (!overrides || typeof overrides !== 'object') return false;
  return Object.values(overrides).some((val) => typeof val === 'string' && val.trim().length > 0);
}
