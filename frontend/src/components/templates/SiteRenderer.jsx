import React from 'react';
import BasicTemplate from './BasicTemplate';
import StandardTemplate from './StandardTemplate';
import ProfessionalTemplate from './ProfessionalTemplate';
import PremiumTemplate from './PremiumTemplate';

export default function SiteRenderer({ site, theme, tierKey }) {
  if (!site || !theme) return null;

  const key = String(tierKey || site.selected_tier || 'basic').toLowerCase();

  switch (key) {
    case 'standard':
      return <StandardTemplate site={site} theme={theme} />;
    case 'professional':
      return <ProfessionalTemplate site={site} theme={theme} />;
    case 'premium':
      return <PremiumTemplate site={site} theme={theme} />;
    case 'basic':
    default:
      return <BasicTemplate site={site} theme={theme} />;
  }
}
