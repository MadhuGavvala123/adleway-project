const mongoose = require('mongoose');

const serviceItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 600 },
  },
  { _id: true }
);

const portfolioItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: '', trim: true, maxlength: 600 },
    image_url: { type: String, default: '', trim: true },
    project_url: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true, maxlength: 160 },
  },
  { _id: true }
);

const reviewItemSchema = new mongoose.Schema(
  {
    client_name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, default: '', trim: true, maxlength: 100 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 600 },
  },
  { _id: true }
);

const businessProfileSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company_name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    tagline: {
      type: String,
      required: [true, 'Tagline is required'],
      trim: true,
      maxlength: 200,
    },
    industry: {
      type: String,
      required: [true, 'Industry selection is required'],
      trim: true,
      lowercase: true,
      enum: ['hospital', 'it-software', 'real-estate', 'restaurant', 'education', 'salon'],
    },
    about_company: {
      type: String,
      required: [true, 'About the Company description is required'],
      trim: true,
      maxlength: 3000,
    },
    logo_url: { type: String, default: '', trim: true },
    founder_name: { type: String, default: '', trim: true, maxlength: 120 },
    founder_title: { type: String, default: 'Founder & Managing Director', trim: true, maxlength: 120 },
    founder_photo_url: { type: String, default: '', trim: true },
    about_founder: { type: String, default: '', trim: true, maxlength: 2000 },
    gallery_images: { type: [galleryItemSchema], default: [] },
    services: { type: [serviceItemSchema], default: [] },
    portfolio: { type: [portfolioItemSchema], default: [] },
    stats: {
      projects_completed: { type: Number, default: 0, min: 0 },
      clients_served: { type: Number, default: 0, min: 0 },
      years_experience: { type: Number, default: 0, min: 0 },
      team_members: { type: Number, default: 0, min: 0 },
    },
    reviews: { type: [reviewItemSchema], default: [] },
    google_map_link: { type: String, default: '', trim: true },
    google_map_embed_url: { type: String, default: '', trim: true },
    contact: {
      phone: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true, lowercase: true },
      address: { type: String, default: '', trim: true },
      social_links: {
        website: { type: String, default: '', trim: true },
        linkedin: { type: String, default: '', trim: true },
        instagram: { type: String, default: '', trim: true },
        facebook: { type: String, default: '', trim: true },
        twitter: { type: String, default: '', trim: true },
      },
    },
    selected_template_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Template',
      default: null,
    },
    selected_tier: {
      type: String,
      enum: ['basic', 'standard', 'professional', 'premium', null],
      default: null,
    },
    is_published: {
      type: Boolean,
      default: false,
      index: true,
    },
    published_at: {
      type: Date,
      default: null,
    },
    custom_themes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    collection: 'business_profiles',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

module.exports = mongoose.model('BusinessProfile', businessProfileSchema);
