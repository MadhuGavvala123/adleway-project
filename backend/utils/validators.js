const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-().]{7,20}$/;

function isValidEmail(value) {
  return EMAIL_REGEX.test(String(value || '').trim());
}

function isValidPhone(value) {
  return PHONE_REGEX.test(String(value || '').trim());
}

function isSafeUrl(value) {
  const v = String(value || '').trim();
  if (!v) return true;
  if (v.startsWith('/uploads/') || v.startsWith('/')) return true;
  try {
    const parsed = new URL(v.startsWith('http') ? v : `https://${v}`);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_err) {
    return false;
  }
}

function sanitizeNonNegativeInt(value, fallback = 0) {
  if (value === '' || value === null || value === undefined) return fallback;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.floor(num);
}

function normalizeExternalUrl(value) {
  const v = String(value || '').trim();
  if (!v) return '';
  if (v.startsWith('/uploads/')) return v;
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

module.exports = {
  isValidEmail,
  isValidPhone,
  isSafeUrl,
  sanitizeNonNegativeInt,
  normalizeExternalUrl,
};
