/**
 * Haversine formula — calculates distance in km between two lat/lng points.
 */
export function getDistanceKm(lat1, lng1, lat2, lng2) {
  if (!lat1 || !lng1 || !lat2 || !lng2) return null;
  const R = 6371; // Earth radius in km
  const dLat = deg2rad(lat2 - lat1);
  const dLng = deg2rad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) *
      Math.cos(deg2rad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

/**
 * Returns a formatted distance string.
 */
export function formatDistance(km) {
  if (km === null || km === undefined) return 'Unknown';
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Geocode a location string using OpenCage API.
 */
export async function geocodeLocation(locationText) {
  const apiKey = import.meta.env.VITE_OPENCAGE_API_KEY;
  if (!apiKey || apiKey === 'your_opencage_api_key_here') {
    console.warn('OpenCage API key not set. Using mock coordinates.');
    return { lat: 19.076, lng: 72.8777 }; // Mumbai default
  }
  const encoded = encodeURIComponent(locationText);
  const res = await fetch(
    `https://api.opencagedata.com/geocode/v1/json?q=${encoded}&key=${apiKey}&limit=1`
  );
  const data = await res.json();
  if (data.results?.length > 0) {
    const { lat, lng } = data.results[0].geometry;
    return { lat, lng };
  }
  throw new Error('Location not found');
}
