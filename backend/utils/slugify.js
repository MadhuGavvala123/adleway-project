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

async function generateUniqueSlug(BusinessProfile, companyName, excludeId = null) {
  const base = toBaseSlug(companyName).slice(0, 60).replace(/-+$/g, '') || 'business';
  let candidate = base;
  let counter = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await BusinessProfile.findOne(query).select('_id').lean();
    if (!existing) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
    if (counter > 100) {
      const suffix = crypto.randomBytes(3).toString('hex');
      candidate = `${base}-${suffix}`;
      const doubleCheck = await BusinessProfile.findOne({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }).select('_id').lean();
      if (!doubleCheck) return candidate;
    }
  }
}

module.exports = { toBaseSlug, generateUniqueSlug };
