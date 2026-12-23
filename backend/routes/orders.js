const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const BusinessProfile = require('../models/BusinessProfile');
const Template = require('../models/Template');
const OrderPayment = require('../models/OrderPayment');
const { requireAuth } = require('../middleware/auth');
const { generateUniqueSlug } = require('../utils/slugify');

const router = express.Router();

function getRazorpayConfig() {
  const key_id = String(process.env.RAZORPAY_KEY_ID || '').trim();
  const key_secret = String(process.env.RAZORPAY_KEY_SECRET || '').trim();
  const isPlaceholder =
    !key_id ||
    !key_secret ||
    key_id.includes('your_key_id_here') ||
    key_secret.includes('your_razorpay_key_secret_here');

  if (isPlaceholder) {
    return null;
  }

  return {
    key_id,
    key_secret,
    client: new Razorpay({ key_id, key_secret }),
  };
}

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const orders = await OrderPayment.find({ user_id: req.user._id })
      .populate('website_id', 'company_name slug industry is_published')
      .populate('template_id', 'tier_name tier_key price')
      .sort({ created_at: -1 })
      .lean();

    return res.json({ success: true, orders });
  } catch (err) {
    return next(err);
  }
});

router.post('/create-razorpay-order', async (req, res, next) => {
  try {
    const rzp = getRazorpayConfig();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message:
          'Razorpay is not configured on the server yet. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env and restart the backend.',
      });
    }

    const { website_id, template_id, tier_key, payer_name = '', preferred_method = 'upi' } = req.body || {};
    const validMethods = ['upi', 'card', 'netbanking', 'wallet', 'razorpay'];
    const selectedMethod = validMethods.includes(String(preferred_method).toLowerCase())
      ? String(preferred_method).toLowerCase()
      : 'razorpay';

    if (!website_id) {
      return res.status(400).json({ success: false, message: 'website_id is required.' });
    }

    const website = await BusinessProfile.findOne({
      _id: website_id,
      user_id: req.user._id,
    });
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    let template = null;
    if (template_id) {
      template = await Template.findById(template_id);
    } else if (tier_key) {
      template = await Template.findOne({ tier_key: String(tier_key).toLowerCase() });
    }
    if (!template) {
      return res.status(404).json({ success: false, message: 'Selected plan not found.' });
    }

    const amountInPaise = Math.round(Number(template.price) * 100);
    const currency = template.currency || 'INR';
    const receipt = `SC-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const razorpayOrder = await rzp.client.orders.create({
      amount: amountInPaise,
      currency,
      receipt,
      notes: {
        website_id: website._id.toString(),
        user_id: req.user._id.toString(),
        tier_key: template.tier_key,
        company_name: website.company_name,
      },
    });

    const orderRecord = await OrderPayment.create({
      user_id: req.user._id,
      website_id: website._id,
      template_id: template._id,
      tier_key: template.tier_key,
      tier_name: template.tier_name,
      industry_key: website.industry,
      amount: template.price,
      currency,
      payment_method: selectedMethod,
      payment_status: 'pending',
      transaction_ref: receipt,
      razorpay_order_id: razorpayOrder.id,
      payer_name: payer_name || req.user.name,
      payer_note: 'Razorpay Checkout order initiated.',
    });

    return res.status(201).json({
      success: true,
      key_id: rzp.key_id,
      order_id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt,
      order_record_id: orderRecord._id,
      tier_key: template.tier_key,
      tier_name: template.tier_name,
      company_name: website.company_name,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/verify-payment', async (req, res, next) => {
  try {
    const rzp = getRazorpayConfig();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on the server.',
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      website_id,
      payer_name = '',
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing Razorpay payment verification details.',
      });
    }

    const orderRecord = await OrderPayment.findOne({
      razorpay_order_id,
      user_id: req.user._id,
    });

    if (!orderRecord) {
      return res.status(404).json({ success: false, message: 'Order record not found.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', rzp.key_secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature));
    const expectedBuf = Buffer.from(expectedSignature);
    const isValid = sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);

    if (!isValid) {
      orderRecord.payment_status = 'failed';
      orderRecord.payer_note = 'Payment signature verification failed.';
      await orderRecord.save();
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed. Please contact support if money was deducted.',
      });
    }

    const website = await BusinessProfile.findOne({
      _id: website_id || orderRecord.website_id,
      user_id: req.user._id,
    });
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website profile not found.' });
    }

    const template = await Template.findById(orderRecord.template_id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Selected plan not found.' });
    }

    let detectedMethod = 'razorpay';
    try {
      const paymentDetails = await rzp.client.payments.fetch(razorpay_payment_id);
      if (paymentDetails && paymentDetails.method) {
        detectedMethod = String(paymentDetails.method);
      }
    } catch {

    }

    const slug = website.slug || (await generateUniqueSlug(BusinessProfile, website.company_name, website._id));

    orderRecord.razorpay_payment_id = razorpay_payment_id;
    orderRecord.razorpay_signature = razorpay_signature;
    orderRecord.payment_method = detectedMethod;
    orderRecord.payment_status = 'paid';
    orderRecord.generated_slug = slug;
    if (payer_name) orderRecord.payer_name = payer_name;
    orderRecord.payer_note = 'Verified Razorpay payment.';
    await orderRecord.save();

    website.slug = slug;
    website.selected_template_id = template._id;
    website.selected_tier = template.tier_key;
    website.is_published = true;
    website.published_at = website.published_at || new Date();
    await website.save();

    const baseUrl = (process.env.PUBLIC_BASE_URL || 'http://localhost:5173').replace(/\/$/, '');

    return res.status(200).json({
      success: true,
      message: 'Payment verified! Your website is now live.',
      order: orderRecord,
      slug,
      public_path: `/site/${slug}`,
      public_url: `${baseUrl}/site/${slug}`,
      website,
      template,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/mark-failed', async (req, res, next) => {
  try {
    const { razorpay_order_id, reason = 'Payment was not completed.' } = req.body || {};
    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'razorpay_order_id is required.' });
    }

    const orderRecord = await OrderPayment.findOneAndUpdate(
      { razorpay_order_id, user_id: req.user._id, payment_status: 'pending' },
      { $set: { payment_status: 'failed', payer_note: String(reason).slice(0, 240) } },
      { returnDocument: 'after' }
    );

    return res.json({ success: true, order: orderRecord });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
