const express = require('express');
const IndustryTheme = require('../models/IndustryTheme');
const Template = require('../models/Template');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/templates/all', async (_req, res, next) => {
  try {
    const templates = await Template.find().sort({ display_order: 1 }).lean();
    return res.json({ success: true, templates });
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const themes = await IndustryTheme.find().sort({ industry_label: 1 }).lean();
    return res.json({ success: true, themes });
  } catch (err) {
    return next(err);
  }
});

router.get('/:industry', requireAuth, async (req, res, next) => {
  try {
    const key = String(req.params.industry || '').trim().toLowerCase();
    const theme = await IndustryTheme.findOne({ industry_key: key }).lean();

    if (!theme) {
      return res.status(404).json({
        success: false,
        message: `Theme not found for industry: ${key}`,
      });
    }

    const templates = await Template.find().sort({ display_order: 1 }).lean();

    const tiers = templates.map((tpl) => ({
      ...tpl,
      industry_style: (theme.tier_styles && theme.tier_styles[tpl.tier_key]) || {},
    }));

    return res.json({
      success: true,
      theme,
      templates: tiers,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
