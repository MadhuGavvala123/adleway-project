const express = require('express');
const BusinessProfile = require('../models/BusinessProfile');
const { requireAuth } = require('../middleware/auth');
const { buildFreeMapEmbedUrl } = require('../utils/mapEmbed');
const {
  isValidEmail,
  isValidPhone,
  isSafeUrl,
  sanitizeNonNegativeInt,
  normalizeExternalUrl,
} = require('../utils/validators');

const router = express.Router();

const ALLOWED_INDUSTRIES = new Set(['hospital', 'it-software', 'real-estate', 'restaurant']);

function sanitizeAndValidateWebsitePayload(body) {
  const errors = [];

  const company_name = String(body.company_name || '').trim();
  const tagline = String(body.tagline || '').trim();
  const industry = String(body.industry || '').trim().toLowerCase();
  const about_company = String(body.about_company || '').trim();

  if (!company_name) errors.push('Company name is required.');
  if (!tagline) errors.push('Tagline is required.');
  if (!ALLOWED_INDUSTRIES.has(industry)) {
    errors.push('Please select a valid industry (Hospital / Healthcare, IT & Software, Real Estate, or Restaurant).');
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

router.use(requireAuth);

router.get('/mine', async (req, res, next) => {
  try {
    const websites = await BusinessProfile.find({ user_id: req.user._id })
      .populate('selected_template_id')
      .sort({ updated_at: -1 })
      .lean();

    return res.json({
      success: true,
      websites,
      website: websites[0] || null,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const website = await BusinessProfile.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    })
      .populate('selected_template_id')
      .lean();

    if (!website) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    return res.json({ success: true, website });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = sanitizeAndValidateWebsitePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join(' '), errors });
    }

    const website = await BusinessProfile.create({
      user_id: req.user._id,
      ...data,
    });

    return res.status(201).json({
      success: true,
      message: 'Business details saved successfully.',
      website,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const existing = await BusinessProfile.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    const { errors, data } = sanitizeAndValidateWebsitePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join(' '), errors });
    }

    Object.assign(existing, data);
    await existing.save();

    return res.json({
      success: true,
      message: existing.is_published
        ? 'Changes saved and live site updated immediately.'
        : 'Business details updated successfully.',
      website: existing,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const existing = await BusinessProfile.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    const allowedFields = [
      'company_name',
      'tagline',
      'industry',
      'about_company',
      'logo_url',
      'founder_name',
      'founder_title',
      'founder_photo_url',
      'about_founder',
      'gallery_images',
      'services',
      'portfolio',
      'stats',
      'reviews',
      'google_map_link',
      'contact',
      'is_published',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (typeof updates.is_published === 'boolean') {
      existing.is_published = updates.is_published;
      delete updates.is_published;
    }

    if (Object.keys(updates).length > 0) {
      const merged = {
        ...existing.toObject(),
        ...updates,
      };
      const { errors, data } = sanitizeAndValidateWebsitePayload(merged);
      if (errors.length > 0) {
        return res.status(400).json({ success: false, message: errors.join(' '), errors });
      }
      Object.assign(existing, data);
    }

    await existing.save();

    return res.json({
      success: true,
      message: 'Website updated successfully.',
      website: existing,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await BusinessProfile.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    return res.json({ success: true, message: 'Website profile deleted.' });
  } catch (err) {
    return next(err);
  }
});

const ARRAY_FIELDS = {
  services: 'services',
  portfolio: 'portfolio',
  gallery: 'gallery_images',
  reviews: 'reviews',
};

router.post('/:id/:section', async (req, res, next) => {
  try {
    const field = ARRAY_FIELDS[req.params.section];
    if (!field) {
      return res.status(404).json({ success: false, message: 'Unknown website section.' });
    }

    const website = await BusinessProfile.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    });
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    website[field].push(req.body);
    await website.save();

    return res.status(201).json({
      success: true,
      message: `Added item to ${req.params.section}.`,
      items: website[field],
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id/:section/:itemId', async (req, res, next) => {
  try {
    const field = ARRAY_FIELDS[req.params.section];
    if (!field) {
      return res.status(404).json({ success: false, message: 'Unknown website section.' });
    }

    const website = await BusinessProfile.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    });
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    website[field].pull({ _id: req.params.itemId });
    await website.save();

    return res.json({
      success: true,
      message: `Removed item from ${req.params.section}.`,
      items: website[field],
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
