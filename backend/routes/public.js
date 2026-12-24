const express = require('express');
const BusinessProfile = require('../models/BusinessProfile');
const OrderPayment = require('../models/OrderPayment');
const IndustryTheme = require('../models/IndustryTheme');
const Template = require('../models/Template');

const router = express.Router();

function mergeTheme(baseTheme, overrideObj) {
  if (!baseTheme) return baseTheme;
  if (!overrideObj || typeof overrideObj !== 'object') return baseTheme;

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
  for (const key of allowedKeys) {
    if (overrideObj[key] && typeof overrideObj[key] === 'string') {
      merged[key] = overrideObj[key];
    }
  }

  if (overrideObj.primary_color || overrideObj.secondary_color) {
    merged.hero_gradient = `linear-gradient(135deg, ${merged.secondary_color} 0%, ${merged.primary_color} 60%, ${merged.accent_color} 100%)`;
  }

  return merged;
}

router.get('/site/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();

    let paidOrder = await OrderPayment.findOne({
      generated_slug: slug,
      payment_status: 'paid',
    })
      .sort({ created_at: -1 })
      .lean();

    let site = null;
    let legacyProfile = null;

    if (paidOrder) {
      if (paidOrder.site_snapshot && typeof paidOrder.site_snapshot === 'object') {
        site = paidOrder.site_snapshot;
      } else {
        legacyProfile = await BusinessProfile.findById(paidOrder.website_id).select('-__v').lean();
        site = legacyProfile;
      }
    } else {
      legacyProfile = await BusinessProfile.findOne({ slug, is_published: true })
        .select('-__v')
        .lean();

      if (legacyProfile) {
        paidOrder = await OrderPayment.findOne({
          website_id: legacyProfile._id,
          payment_status: 'paid',
        })
          .sort({ created_at: -1 })
          .lean();
        site = (paidOrder && paidOrder.site_snapshot) || legacyProfile;
      }
    }

    if (!site || !paidOrder) {
      return res.status(404).json({
        success: false,
        message: 'This website is not published yet.',
      });
    }

    const effectiveIndustry = site.industry || paidOrder.industry_key || 'hospital';

    const [baseTheme, primaryTemplate] = await Promise.all([
      IndustryTheme.findOne({ industry_key: effectiveIndustry }).lean(),
      paidOrder.template_id
        ? Template.findById(paidOrder.template_id).lean()
        : Promise.resolve(null),
    ]);

    const template =
      primaryTemplate ||
      (await Template.findOne({ tier_key: paidOrder.tier_key }).lean());

    const tierKey = (template && template.tier_key) || paidOrder.tier_key;
    const savedOverride =
      paidOrder.theme_overrides ||
      (legacyProfile && legacyProfile.custom_themes && legacyProfile.custom_themes[tierKey]) ||
      null;

    const mergedTheme = mergeTheme(baseTheme, savedOverride);

    return res.json({
      success: true,
      site: {
        ...site,
        slug: paidOrder.generated_slug || site.slug,
        selected_tier: tierKey,
        user_id: undefined,
      },
      theme: mergedTheme,
      template,
      order_summary: {
        tier_name: paidOrder.tier_name,
        tier_key: tierKey,
        transaction_ref: paidOrder.transaction_ref,
        published_at: paidOrder.created_at || site.published_at,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
