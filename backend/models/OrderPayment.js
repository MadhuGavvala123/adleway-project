const mongoose = require('mongoose');

const orderPaymentSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    website_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BusinessProfile',
      required: true,
      index: true,
    },
    template_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Template',
      required: true,
    },
    tier_key: {
      type: String,
      required: true,
      enum: ['basic', 'standard', 'professional', 'premium'],
    },
    tier_name: {
      type: String,
      required: true,
    },
    industry_key: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    payment_method: {
      type: String,
      default: 'razorpay',
    },
    payment_status: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
      index: true,
    },
    transaction_ref: {
      type: String,
      required: true,
      unique: true,
    },
    razorpay_order_id: {
      type: String,
      default: '',
      index: true,
    },
    razorpay_payment_id: {
      type: String,
      default: '',
    },
    razorpay_signature: {
      type: String,
      default: '',
    },
    generated_slug: {
      type: String,
      default: '',
      index: true,
    },
    theme_overrides: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    site_snapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    payer_name: {
      type: String,
      default: '',
    },
    payer_note: {
      type: String,
      default: '',
    },
  },
  {
    collection: 'orders_payments',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

module.exports = mongoose.model('OrderPayment', orderPaymentSchema);
