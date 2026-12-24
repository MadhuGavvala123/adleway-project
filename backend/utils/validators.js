const { buildFreeMapEmbedUrl } = require('./mapEmbed');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-().]{7,20}$/;
const ALLOWED_INDUSTRIES = new Set(['hospital', 'it-software', 'real-estate', 'restaurant', 'education', 'salon']);

function isValidEmail(value) {
  return EMAIL_REGEX.test(String(value || '').trim());
}

function isValidPhone(value) {
  return PHONE_REGEX.test(String(value || '').trim());
}

function isSafeUrl(value) {
  const v = String(value || '').trim();
  if (!v) return true;
  if (v.startsWith('/uploads/') || v.startsWith('/api/') || v.startsWith('/')) return true;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(v)) return true;
  try {
    const parsed = new URL(v.startsWith('http') ? v : `https://${v}`);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_err) {
    return false;
  }
}

function sanitizeNonNegativeInt(value, fallback = 0) {
  if (value === '' || value === null || value === undefined) return fallback;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.floor(num);
}

function normalizeExternalUrl(value) {
  const v = String(value || '').trim();
  if (!v) return '';
  if (v.startsWith('/uploads/')) return v;
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

function sanitizeAndValidateWebsitePayload(body = {}) {
  const errors = [];

  const company_name = String(body.company_name || '').trim();
  const tagline = String(body.tagline || '').trim();
  const industry = String(body.industry || '').trim().toLowerCase();
  const about_company = String(body.about_company || '').trim();

  if (!company_name) errors.push('Company name is required.');
  if (!tagline) errors.push('Tagline is required.');
  if (!ALLOWED_INDUSTRIES.has(industry)) {
    errors.push('Please select a valid industry (Hospital / Healthcare, IT & Software, Real Estate, Restaurant, Education & Training, or Salon & Wellness).');
  }
  if (!about_company) errors.push('About the Company description is required.');

  const logo_url = String(body.logo_url || '').trim();
  const founder_name = String(body.founder_name || '').trim();
  const founder_title = String(body.founder_title || 'Founder & Managing Director').trim();
  const founder_photo_url = String(body.founder_photo_url || '').trim();
  const about_founder = String(body.about_founder || '').trim();

  if (logo_url && !isSafeUrl(logo_url)) errors.push('Logo URL is invalid.');
  if (founder_photo_url && !isSafeUrl(founder_photo_url)) errors.push('Founder photo URL is invalid.');

  const rawServices = Array.isArray(body.services) ? body.services : [];
  const services = rawServices
    .map((s) => ({
      title: String((s && s.title) || '').trim(),
      description: String((s && s.description) || '').trim(),
    }))
    .filter((s) => s.title || s.description);

  for (const s of services) {
    if (!s.title || !s.description) {
      errors.push('Each service entry must include both a title and a short description.');
      break;
    }
  }

  const rawPortfolio = Array.isArray(body.portfolio) ? body.portfolio : [];
  const portfolio = rawPortfolio
    .map((p) => ({
      title: String((p && p.title) || '').trim(),
      description: String((p && p.description) || '').trim(),
      image_url: String((p && p.image_url) || '').trim(),
      project_url: p && p.project_url ? normalizeExternalUrl(p.project_url) : '',
    }))
    .filter((p) => p.title);

  const rawGallery = Array.isArray(body.gallery_images) ? body.gallery_images : [];
  const gallery_images = rawGallery
    .map((g) => {
      if (typeof g === 'string') return { url: g.trim(), caption: '' };
      return {
        url: String((g && g.url) || '').trim(),
        caption: String((g && g.caption) || '').trim(),
      };
    })
    .filter((g) => g.url && isSafeUrl(g.url));

  const rawStats = body.stats || {};
  const projects_completed = sanitizeNonNegativeInt(rawStats.projects_completed, 0);
  const clients_served = sanitizeNonNegativeInt(rawStats.clients_served, 0);
  const years_experience = sanitizeNonNegativeInt(rawStats.years_experience, 0);
  const team_members = sanitizeNonNegativeInt(rawStats.team_members, 0);

  if (
    projects_completed === null ||
    clients_served === null ||
    years_experience === null ||
    team_members === null
  ) {
    errors.push('All business stat counters must be non-negative integers.');
  }

  const rawReviews = Array.isArray(body.reviews) ? body.reviews : [];
  const reviews = rawReviews
    .map((r) => ({
      client_name: String((r && r.client_name) || '').trim(),
      role: String((r && r.role) || '').trim(),
      rating: Math.min(5, Math.max(1, Math.round(Number((r && r.rating) || 5)))),
      comment: String((r && r.comment) || '').trim(),
    }))
    .filter((r) => r.client_name && r.comment);

  const rawContact = body.contact || {};
  const phone = String(rawContact.phone || '').trim();
  const email = String(rawContact.email || '').trim().toLowerCase();
  const address = String(rawContact.address || '').trim();
  const rawSocial = rawContact.social_links || {};

  if (phone && !isValidPhone(phone)) errors.push('Please provide a valid phone number.');
  if (email && !isValidEmail(email)) errors.push('Please provide a valid contact email address.');

  const social_links = {
    website: rawSocial.website ? normalizeExternalUrl(rawSocial.website) : '',
    linkedin: rawSocial.linkedin ? normalizeExternalUrl(rawSocial.linkedin) : '',
    instagram: rawSocial.instagram ? normalizeExternalUrl(rawSocial.instagram) : '',
    facebook: rawSocial.facebook ? normalizeExternalUrl(rawSocial.facebook) : '',
    twitter: rawSocial.twitter ? normalizeExternalUrl(rawSocial.twitter) : '',
  };

  const google_map_link = String(body.google_map_link || '').trim();
  const google_map_embed_url = buildFreeMapEmbedUrl(google_map_link, address);

  return {
    errors,
    data: {
      company_name,
      tagline,
      industry,
      about_company,
      logo_url,
      founder_name,
      founder_title,
      founder_photo_url,
      about_founder,
      services,
      portfolio,
      gallery_images,
      stats: {
        projects_completed: projects_completed || 0,
        clients_served: clients_served || 0,
        years_experience: years_experience || 0,
        team_members: team_members || 0,
      },
      reviews,
      google_map_link,
      google_map_embed_url,
      contact: {
        phone,
        email,
        address,
        social_links,
      },
    },
  };
}

function buildSiteSnapshot(profile) {
  if (!profile) return null;
  const plain = typeof profile.toObject === 'function' ? profile.toObject() : profile;
  const { data } = sanitizeAndValidateWebsitePayload(plain);
  return data;
}

module.exports = {
  isValidEmail,
  isValidPhone,
  isSafeUrl,
  sanitizeNonNegativeInt,
  normalizeExternalUrl,
  sanitizeAndValidateWebsitePayload,
  buildSiteSnapshot,
};
