const express = require('express');
const BusinessProfile = require('../models/BusinessProfile');
const OrderPayment = require('../models/OrderPayment');
const IndustryTheme = require('../models/IndustryTheme');
const Template = require('../models/Template');

const router = express.Router();

router.get('/site/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();

    const site = await BusinessProfile.findOne({ slug, is_published: true })
      .select('-__v')
      .lean();

    if (!site) {
      return res.status(404).json({
        success: false,
        message: 'Published website not found. Please check the URL.',
      });
    }

    const paidOrder = await OrderPayment.findOne({
      website_id: site._id,
      payment_status: 'paid',
    })
      .sort({ created_at: -1 })
      .select('tier_key tier_name amount payment_status transaction_ref created_at')
      .lean();

    if (!paidOrder) {
      return res.status(403).json({
        success: false,
        message: 'This website has not completed payment yet.',
      });
    }

    const [theme, template] = await Promise.all([
      IndustryTheme.findOne({ industry_key: site.industry }).lean(),
      site.selected_template_id
        ? Template.findById(site.selected_template_id).lean()
        : Template.findOne({ tier_key: paidOrder.tier_key }).lean(),
    ]);

    return res.json({
      success: true,
      site: {
        ...site,
        user_id: undefined,
      },
      theme,
      template,
      order_summary: {
        tier_name: paidOrder.tier_name,
        tier_key: paidOrder.tier_key,
        published_at: site.published_at || paidOrder.created_at,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
