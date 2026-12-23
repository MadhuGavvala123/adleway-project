const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema(
  {
    tier_key: {
      type: String,
      required: true,
      unique: true,
      enum: ['basic', 'standard', 'professional', 'premium'],
    },
    tier_name: {
      type: String,
      required: true,
      trim: true,
    },
    display_order: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      enum: [999, 1999, 2999, 3999],
    },
    currency: {
      type: String,
      default: 'INR',
    },
    badge: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: true,
    },
    included_features: {
      type: [String],
      default: [],
    },
    sections_enabled: {
      company_info: { type: Boolean, default: true },
      services: { type: Boolean, default: true },
      contact_footer: { type: Boolean, default: true },
      industry_theme: { type: Boolean, default: true },
      founder_profile: { type: Boolean, default: false },
      stats_counters: { type: Boolean, default: false },
      google_map: { type: Boolean, default: false },
      portfolio: { type: Boolean, default: false },
      gallery: { type: Boolean, default: false },
      reviews: { type: Boolean, default: false },
      enhanced_hero: { type: Boolean, default: false },
    },
  },
  {
    collection: 'templates',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

module.exports = mongoose.model('Template', templateSchema);
