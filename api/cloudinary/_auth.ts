import crypto from 'node:crypto';

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'karomi-5f478';
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const DEFAULT_ADMIN_EMAILS = [
  'taslimaakter2904@gmail.com',
  'robiulshadhin139@gmail.com',
  'karomigrouppersonal123@gmail.com',
];

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let certCache: CertCache | null = null;

const rateBuckets = new Map<string, { count: number; resetAtMs: number }>();

export interface VerifiedFirebaseToken {
  uid: string;
  email: string;
  emailVerified: boolean;
  signInProvider: string;
}

function getAllowedAdminEmails(): Set<string> {
  const extra = (process.env.ADMIN_ALLOWED_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...extra]);
}

function parseMaxAgeMs(cacheControlHeader: string | null): number {
  if (!cacheControlHeader) return 5 * 60 * 1000;
  const match = cacheControlHeader.match(/max-age=(\d+)/i);
  if (!match) return 5 * 60 * 1000;
  const seconds = Math.min(3600, Math.max(60, Number(match[1])));
  return seconds * 1000;
}

async function fetchGooglePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && certCache && now < certCache.expiresAtMs) {
    return certCache.certs;
  }

  const res = await fetch(GOOGLE_CERTS_URL, { method: 'GET' });
  if (!res.ok) {
    throw new Error('Could not fetch Firebase verification certificates.');
  }
  const certs = (await res.json()) as Record<string, string>;
  certCache = {
    certs,
    expiresAtMs: now + parseMaxAgeMs(res.headers.get('cache-control')),
  };
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const raw = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(raw) as T;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseToken> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed authentication token.');
  }
  const [headerSeg, payloadSeg, sigSeg] = parts;

  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSeg);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Unsupported authentication token header.');
  }

  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
    firebase?: { sign_in_provider?: string };
  }>(payloadSeg);

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;

  if (payload.aud !== FIREBASE_PROJECT_ID || payload.iss !== expectedIssuer) {
    throw new Error('Authentication token does not match this project.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
    throw new Error('Invalid token subject.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Authentication session expired. Please sign in again.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Invalid token issue timestamp.');
  }
  if (typeof payload.auth_time !== 'number' || payload.auth_time > nowSec + 300) {
    throw new Error('Invalid token auth timestamp.');
  }

  let certs = await fetchGooglePublicCerts(false);
  let pem = certs[header.kid];
  if (!pem) {
    certs = await fetchGooglePublicCerts(true);
    pem = certs[header.kid];
  }
  if (!pem) {
    throw new Error('Unrecognized Firebase signing key.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerSeg}.${payloadSeg}`);
  verifier.end();
  const signatureOk = verifier.verify(pem, Buffer.from(sigSeg, 'base64url'));
  if (!signatureOk) {
    throw new Error('Invalid authentication token signature.');
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '',
    emailVerified: payload.email_verified === true,
    signInProvider: String(payload.firebase?.sign_in_provider || ''),
  };
}

export function isAuthorizedAdminClaims(token: VerifiedFirebaseToken): boolean {
  if (!token.email || !getAllowedAdminEmails().has(token.email)) {
    return false;
  }
  return token.emailVerified || token.signInProvider === 'password';
}

export function extractBearerToken(
  headers?: Record<string, string | string[] | undefined>
): string | null {
  if (!headers) return null;
  const raw = headers.authorization ?? headers.Authorization;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string') return null;
  const match = value.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export async function requireAdminRequest(
  headers?: Record<string, string | string[] | undefined>
): Promise<{ ok: true; admin: VerifiedFirebaseToken } | { ok: false; status: number; error: string }> {
  const token = extractBearerToken(headers);
  if (!token) {
    return { ok: false, status: 401, error: 'Admin authentication required.' };
  }
  try {
    const claims = await verifyFirebaseIdToken(token);
    if (!isAuthorizedAdminClaims(claims)) {
      return { ok: false, status: 403, error: 'Admin permission required for this action.' };
    }
    return { ok: true, admin: claims };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid admin authentication token.';
    return { ok: false, status: 401, error: message };
  }
}

export function getClientIp(
  headers?: Record<string, string | string[] | undefined>,
  fallbackIp?: string
): string {
  const forwarded = headers?.['x-forwarded-for'] ?? headers?.['X-Forwarded-For'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  return fallbackIp || 'unknown';
}

export function checkRateLimit(
  key: string,
  maxRequests = 40,
  windowMs = 60 * 1000
): boolean {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [entryKey, entry] of rateBuckets.entries()) {
      if (now >= entry.resetAtMs) rateBuckets.delete(entryKey);
    }
  }
  const existing = rateBuckets.get(key);
  if (!existing || now >= existing.resetAtMs) {
    rateBuckets.set(key, { count: 1, resetAtMs: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

const SAFE_RASTER_DATA_URL_RE =
  /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_CLOUDINARY_URL_RE = /^https:\/\/res\.cloudinary\.com\/[a-zA-Z0-9_-]+\/image\/upload\//;
const SAFE_FOLDER_RE = /^karomi-store(?:\/[a-zA-Z0-9_-]+)*$/;

export function validateUploadPayload(
  rawBody: Record<string, unknown> | undefined,
  defaultFolder: string
):
  | { ok: true; image: string; folder: string }
  | { ok: false; status: number; error: string } {
  const image = typeof rawBody?.image === 'string' ? rawBody.image.trim() : '';
  const requestedFolder =
    typeof rawBody?.folder === 'string' ? rawBody.folder.trim() : defaultFolder;
  const cleanedFolder = requestedFolder.replace(/^\/+|\/+$/g, '') || defaultFolder;

  if (!SAFE_FOLDER_RE.test(cleanedFolder) || cleanedFolder.length > 100) {
    return { ok: false, status: 400, error: 'Invalid upload folder path.' };
  }

  if (!image) {
    return { ok: false, status: 400, error: 'Missing image payload.' };
  }

  if (image.length > 8 * 1024 * 1024) {
    return {
      ok: false,
      status: 413,
      error: 'Image is too large. Please choose a smaller file.',
    };
  }

  if (!SAFE_RASTER_DATA_URL_RE.test(image) && !SAFE_CLOUDINARY_URL_RE.test(image)) {
    return {
      ok: false,
      status: 400,
      error: 'Only valid JPEG, PNG, WebP, or GIF image uploads are allowed.',
    };
  }

  return { ok: true, image, folder: cleanedFolder };
}

export function validateDestroyPublicIds(rawBody: Record<string, unknown> | undefined): string[] {
  const rawIds: string[] = [];
  if (typeof rawBody?.publicId === 'string' && rawBody.publicId.trim()) {
    rawIds.push(rawBody.publicId.trim());
  }
  if (Array.isArray(rawBody?.publicIds)) {
    for (const item of rawBody.publicIds) {
      if (typeof item === 'string' && item.trim()) rawIds.push(item.trim());
    }
  }

  return Array.from(
    new Set(
      rawIds
        .map((id) => id.replace(/^\/+|\/+$/g, ''))
        .filter((id) => /^karomi-store\/[a-zA-Z0-9/_-]+$/.test(id) && !id.includes('..'))
    )
  ).slice(0, 50);
}
