const mongoose = require('mongoose');

const industryThemeSchema = new mongoose.Schema(
  {
    industry_key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    industry_label: {
      type: String,
      required: true,
      trim: true,
    },
    short_description: {
      type: String,
      default: '',
    },
    primary_color: { type: String, required: true },
    secondary_color: { type: String, required: true },
    accent_color: { type: String, required: true },
    surface_color: { type: String, default: '#f8fafc' },
    card_bg: { type: String, default: '#ffffff' },
    text_color: { type: String, default: '#0f172a' },
    muted_color: { type: String, default: '#475569' },
    hero_gradient: { type: String, default: '' },
    banner_image_url: { type: String, required: true },
    secondary_banner_url: { type: String, default: '' },
    gallery_images: {
      type: [
        {
          url: { type: String, required: true },
          caption: { type: String, default: '' },
        },
      ],
      default: [],
    },
    highlights: {
      type: [String],
      default: [],
    },
    font_style: { type: String, required: true },
    heading_font: { type: String, default: 'Inter, system-ui, sans-serif' },
    body_font: { type: String, default: 'Inter, system-ui, sans-serif' },
    icons: {
      primary: { type: String, default: 'Building2' },
      services: { type: String, default: 'Briefcase' },
      stats: { type: String, default: 'Award' },
      portfolio: { type: String, default: 'Layers' },
      reviews: { type: String, default: 'MessageSquareQuote' },
      contact: { type: String, default: 'PhoneCall' },
      location: { type: String, default: 'MapPin' },
    },
    labels: {
      services_heading: { type: String, default: 'Our Services' },
      portfolio_heading: { type: String, default: 'Featured Work' },
      reviews_heading: { type: String, default: 'Client Testimonials' },
      founder_heading: { type: String, default: 'Meet the Founder' },
      cta_primary: { type: String, default: 'Get in Touch' },
      cta_secondary: { type: String, default: 'Explore Services' },
      stat_projects_label: { type: String, default: 'Total Projects Completed' },
      stat_clients_label: { type: String, default: 'Total Clients Served' },
      hero_badge: { type: String, default: 'Trusted Excellence' },
    },
    tier_styles: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    collection: 'industry_themes',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

module.exports = mongoose.model('IndustryTheme', industryThemeSchema);
