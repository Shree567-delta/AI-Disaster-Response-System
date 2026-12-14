import fetch from 'node-fetch';

/**
 * Simple in‑memory cache for reverse‑geocoding results to avoid duplicate Nominatim calls.
 * Key is `${lat},${lon}`.
 */
const cache = new Map<string, any>();

/**
 * Perform reverse geocoding via Nominatim (OpenStreetMap).
 * Returns a partial address object matching the fields added to EmergencyReport.
 * The function respects Nominatim usage policy by providing a custom User‑Agent.
 */
export async function reverseGeocode(lat: number, lon: number): Promise<{
  display_address?: string;
  neighbourhood?: string;
  locality?: string;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  geocoding_status?: string;
}> {
  const key = `${lat},${lon}`;
  if (cache.has(key)) {
    return cache.get(key);
  }

  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('format', 'json');
  url.searchParams.set('lat', lat.toString());
  url.searchParams.set('lon', lon.toString());
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('zoom', '18');
  // Nominatim requires a valid HTTP Referer or User-Agent identifying the application.
  const headers = { 'User-Agent': 'AI-Disaster-Response-System/1.0 (+https://github.com/yourrepo)' };

  try {
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) {
      return { geocoding_status: `error:${res.status}` };
    }
    const data = await res.json();
    const addr = data.address || {};
    const result = {
      display_address: data.display_name,
      neighbourhood: addr.neighbourhood || addr.suburb,
      locality: addr.village || addr.town || addr.city_district,
      city: addr.city || addr.town,
      district: addr.county || addr.state_district,
      state: addr.state,
      country: addr.country,
      postal_code: addr.postcode,
      geocoding_status: 'ok',
    };
    cache.set(key, result);
    return result;
  } catch (e:any) {
    return { geocoding_status: `exception:${e.message}` };
  }
}

