const SAFE_RASTER_DATA_URL_RE =
  /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeImageUrl(url?: string | null, fallback = ''): string {
  const raw = typeof url === 'string' ? url.trim() : '';
  if (!raw) return fallback;
  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  if (SAFE_RASTER_DATA_URL_RE.test(raw)) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function sanitizePhoneHref(phone?: string | null): string {
  const cleaned = typeof phone === 'string' ? phone.replace(/[^\d+()-]/g, '') : '';
  return cleaned ? `tel:${cleaned}` : '#';
}

export function sanitizeMailtoHref(email?: string | null): string {
  const cleaned = typeof email === 'string' ? email.trim() : '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) ? `mailto:${cleaned}` : '#';
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function stripDangerousKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (!FORBIDDEN_KEYS.has(k)) {
        out[k] = stripDangerousKeys(v);
      }
    }
    return out as T;
  }
  return input;
}
