function isGoogleMapsHost(url) {
  return /^https?:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(
    String(url || '').trim()
  );
}

export function buildFreeMapEmbedUrl(rawInput, fallbackAddress = '') {
  const input = String(rawInput || '').trim();
  const fallback = String(fallbackAddress || '').trim();
  const source = input || fallback;

  if (!source) return '';

  const iframeSrcMatch = source.match(/src=["'](https:\/\/[^"']+)["']/i);
  if (iframeSrcMatch && isGoogleMapsHost(iframeSrcMatch[1])) {
    return iframeSrcMatch[1];
  }

  if (/^https?:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(source)) {
    return source.replace(/^http:\/\//i, 'https://');
  }
  if (/^https?:\/\/maps\.google\.[a-z.]+\/maps\?.*output=embed/i.test(source)) {
    return source.replace(/^http:\/\//i, 'https://');
  }

  if (isGoogleMapsHost(source)) {
    const coordMatch = source.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(`${coordMatch[1]},${coordMatch[2]}`)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
    try {
      const parsed = new URL(source);
      const q = parsed.searchParams.get('q') || parsed.searchParams.get('query');
      if (q) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      const ll = parsed.searchParams.get('ll');
      if (ll) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(ll)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      const placeMatch = parsed.pathname.match(/\/place\/([^/]+)/);
      if (placeMatch) {
        const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
        return `https://maps.google.com/maps?q=${encodeURIComponent(placeName)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
    } catch {

    }
    if (fallback) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(fallback)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
    }
    return '';
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(source)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}

export async function searchMapAddresses(query) {
  const clean = String(query || '').trim();
  if (clean.length < 3) return [];
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(clean)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });
  if (!res.ok) return [];
  const data = await res.json();
  if (!Array.isArray(data)) return [];
  return data.map((item) => ({
    id: String(item.place_id || `${item.lat},${item.lon}`),
    label: item.display_name,
    lat: item.lat,
    lon: item.lon,
    mapsUrl: `https://www.google.com/maps?q=${item.lat},${item.lon}`,
  }));
}

export function buildExternalMapLink(rawInput, fallbackAddress = '') {
  const input = String(rawInput || '').trim();
  const fallback = String(fallbackAddress || '').trim();

  if (input && /^https?:\/\//i.test(input) && isGoogleMapsHost(input)) {
    return input;
  }
  const query = input && !input.includes('<iframe') ? input : fallback;
  if (!query) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
