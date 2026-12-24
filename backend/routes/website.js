const express = require('express');
const BusinessProfile = require('../models/BusinessProfile');
const { requireAuth } = require('../middleware/auth');
const { sanitizeAndValidateWebsitePayload } = require('../utils/validators');

const router = express.Router();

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
    if (req.body && req.body.custom_themes && typeof req.body.custom_themes === 'object') {
      existing.custom_themes = {
        ...(existing.custom_themes || {}),
        ...req.body.custom_themes,
      };
      existing.markModified('custom_themes');
    }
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
      'custom_themes',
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

    if (updates.custom_themes && typeof updates.custom_themes === 'object') {
      existing.custom_themes = {
        ...(existing.custom_themes || {}),
        ...updates.custom_themes,
      };
      existing.markModified('custom_themes');
      delete updates.custom_themes;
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
