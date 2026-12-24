const crypto = require('crypto');

function toBaseSlug(text) {
  const cleaned = String(text || '')
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return cleaned || `business-${crypto.randomBytes(3).toString('hex')}`;
}

async function isSlugTaken(BusinessProfile, OrderPayment, candidate, excludeWebsiteId = null) {
  const profileQuery = { slug: candidate };
  if (excludeWebsiteId) {
    profileQuery._id = { $ne: excludeWebsiteId };
  }
  const existingProfile = await BusinessProfile.findOne(profileQuery).select('_id').lean();
  if (existingProfile) return true;

  if (OrderPayment) {
    const existingOrder = await OrderPayment.findOne({ generated_slug: candidate }).select('_id').lean();
    if (existingOrder) return true;
  }
  return false;
}

async function generateUniqueSlug(BusinessProfile, companyName, excludeId = null) {
  const base = toBaseSlug(companyName).slice(0, 60).replace(/-+$/g, '') || 'business';
  let candidate = base;
  let counter = 2;

  while (true) {
    const taken = await isSlugTaken(BusinessProfile, null, candidate, excludeId);
    if (!taken) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
    if (counter > 100) {
      const suffix = crypto.randomBytes(3).toString('hex');
      candidate = `${base}-${suffix}`;
      const doubleCheck = await isSlugTaken(BusinessProfile, null, candidate, excludeId);
      if (!doubleCheck) return candidate;
    }
  }
}

async function generateUniqueOrderSlug(BusinessProfile, OrderPayment, companyName, tierKey = '') {
  const base = toBaseSlug(companyName).slice(0, 50).replace(/-+$/g, '') || 'business';
  const tier = toBaseSlug(tierKey || '');

  if (!(await isSlugTaken(BusinessProfile, OrderPayment, base))) {
    return base;
  }

  const tierBase = tier ? `${base}-${tier}` : base;
  if (tier && !(await isSlugTaken(BusinessProfile, OrderPayment, tierBase))) {
    return tierBase;
  }

  let counter = 2;
  while (true) {
    const candidate = `${tierBase}-${counter}`;
    if (!(await isSlugTaken(BusinessProfile, OrderPayment, candidate))) {
      return candidate;
    }
    counter += 1;
    if (counter > 100) {
      const suffix = crypto.randomBytes(3).toString('hex');
      const fallback = `${tierBase}-${suffix}`;
      if (!(await isSlugTaken(BusinessProfile, OrderPayment, fallback))) {
        return fallback;
      }
    }
  }
}

module.exports = { toBaseSlug, generateUniqueSlug, generateUniqueOrderSlug };
