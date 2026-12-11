import { getAdminBearerToken } from '../lib/firebase';

export interface ImageUploadResult {
  url: string;
  storage: 'cloudinary' | 'local';
  originalBytes: number;
  compressedBytes: number;
  width?: number;
  height?: number;
}

export function formatImageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const payload = dataUrl.slice(commaIdx + 1);
  if (dataUrl.slice(0, commaIdx).includes(';base64')) {
    return Math.round((payload.length * 3) / 4);
  }
  return payload.length;
}

function getTargetKbForDimension(maxDim: number): {
  effectiveMaxDim: number;
  targetBytes: number;
} {
  if (maxDim <= 512) {
    // Store logo
    return { effectiveMaxDim: 420, targetBytes: 25 * 1024 };
  }
  if (maxDim <= 800) {
    // Product, brand card, community photos
    return { effectiveMaxDim: 640, targetBytes: 42 * 1024 };
  }
  if (maxDim <= 1200) {
    // Mobile banners
    return { effectiveMaxDim: 960, targetBytes: 65 * 1024 };
  }
  // Wide desktop hero & promo banners (1440px baseline, <= 95 KB target)
  return { effectiveMaxDim: 1440, targetBytes: 95 * 1024 };
}

export function optimizeCloudinaryDeliveryUrl(url: string): string {
  if (!url.includes('res.cloudinary.com/') || !url.includes('/image/upload/')) {
    return url;
  }
  if (url.includes('/image/upload/f_auto') || url.includes('/image/upload/q_auto')) {
    return url;
  }
  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto:good/');
}

function encodeCanvasOptimal(
  canvas: HTMLCanvasElement,
  quality: number
): { dataUrl: string; bytes: number } {
  const webp = canvas.toDataURL('image/webp', quality);
  const chosen = webp.startsWith('data:image/webp')
    ? webp
    : canvas.toDataURL('image/jpeg', quality);
  return { dataUrl: chosen, bytes: estimateDataUrlBytes(chosen) };
}

export async function compressImageToDataUrl(
  file: File,
  maxDim = 680
): Promise<{ dataUrl: string; bytes: number; width: number; height: number }> {
  const allowedRasterTypes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']);
  if (file.type && !allowedRasterTypes.has(file.type.toLowerCase())) {
    throw new Error('Please upload a JPEG, PNG, WebP, or GIF image file.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const originalDataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const { effectiveMaxDim, targetBytes } = getTargetKbForDimension(maxDim);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve({
            dataUrl: originalDataUrl,
            bytes: file.size || estimateDataUrlBytes(originalDataUrl),
            width: img.width,
            height: img.height,
          });
          return;
        }

        const renderAt = (dimLimit: number, quality: number) => {
          const scale = Math.min(1, dimLimit / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          canvas.width = w;
          canvas.height = h;
          ctx.clearRect(0, 0, w, h);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          return { ...encodeCanvasOptimal(canvas, quality), w, h };
        };

        // Adaptive quality & dimension pass to shrink file size cleanly for web
        const qualitySteps = [0.8, 0.72, 0.64, 0.56, 0.48];
        let best = renderAt(effectiveMaxDim, qualitySteps[0]);

        for (let i = 1; i < qualitySteps.length && best.bytes > targetBytes; i++) {
          const candidate = renderAt(effectiveMaxDim, qualitySteps[i]);
          if (candidate.bytes < best.bytes) {
            best = candidate;
          }
        }

        // If still heavier than target (e.g., complex 4K photo), step down resolution slightly
        if (best.bytes > targetBytes) {
          const smallerDim = Math.round(effectiveMaxDim * 0.8);
          for (const q of [0.68, 0.56, 0.46]) {
            const candidate = renderAt(smallerDim, q);
            if (candidate.bytes < best.bytes) {
              best = candidate;
            }
            if (best.bytes <= targetBytes) break;
          }
        }

        // Never return a re-encoded result larger than an already-small original file
        const originalBytes = file.size || estimateDataUrlBytes(originalDataUrl);
        if (
          Math.max(img.width, img.height) <= effectiveMaxDim &&
          originalBytes > 0 &&
          originalBytes < best.bytes
        ) {
          resolve({
            dataUrl: originalDataUrl,
            bytes: originalBytes,
            width: img.width,
            height: img.height,
          });
          return;
        }

        resolve({
          dataUrl: best.dataUrl,
          bytes: best.bytes,
          width: best.w,
          height: best.h,
        });
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadStoreImage(
  file: File,
  options: { maxDim?: number; folder?: string } = {}
): Promise<ImageUploadResult> {
  const { maxDim = 800, folder = 'karomi-store' } = options;
  const originalBytes = file.size;
  const optimized = await compressImageToDataUrl(file, maxDim);

  // 1. Direct browser upload when public unsigned preset env vars are set
  const publicCloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const publicPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();
  if (publicCloudName && publicPreset) {
    try {
      const formData = new FormData();
      formData.append('file', optimized.dataUrl);
      formData.append('upload_preset', publicPreset);
      formData.append('folder', folder);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(publicCloudName)}/image/upload`,
        { method: 'POST', body: formData }
      );
      if (res.ok) {
        const data = (await res.json()) as { secure_url?: string };
        if (data.secure_url) {
          return {
            url: optimizeCloudinaryDeliveryUrl(data.secure_url),
            storage: 'cloudinary',
            originalBytes,
            compressedBytes: optimized.bytes,
            width: optimized.width,
            height: optimized.height,
          };
        }
      }
    } catch {
      // Fall through to server proxy or local fallback
    }
  }

  // 2. Server-side signed upload proxy (/api/cloudinary/upload — Express & Vercel Serverless)
  try {
    const token = await getAdminBearerToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch('/api/cloudinary/upload', {
      method: 'POST',
      headers,
      body: JSON.stringify({ image: optimized.dataUrl, folder }),
    });
    if (res.ok) {
      const data = (await res.json()) as { url?: string };
      if (data.url) {
        return {
          url: optimizeCloudinaryDeliveryUrl(data.url),
          storage: 'cloudinary',
          originalBytes,
          compressedBytes: optimized.bytes,
          width: optimized.width,
          height: optimized.height,
        };
      }
    }
  } catch {
    // Fallback to local compressed image if offline or server proxy unreachable
  }

  return {
    url: optimized.dataUrl,
    storage: 'local',
    originalBytes,
    compressedBytes: optimized.bytes,
    width: optimized.width,
    height: optimized.height,
  };
}

export async function fetchCloudinaryStatus(): Promise<{
  configured: boolean;
  mode: 'signed' | 'unsigned' | 'local';
  cloudName: string | null;
}> {
  const publicCloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const publicPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();
  if (publicCloudName && publicPreset) {
    return { configured: true, mode: 'unsigned', cloudName: publicCloudName };
  }

  try {
    const res = await fetch('/api/cloudinary/status');
    if (res.ok) {
      return (await res.json()) as {
        configured: boolean;
        mode: 'signed' | 'unsigned' | 'local';
        cloudName: string | null;
      };
    }
  } catch {
    // Ignore status check errors
  }

  return { configured: false, mode: 'local', cloudName: null };
}

export function isCloudinaryUrl(url?: string | null): boolean {
  return Boolean(url && url.includes('res.cloudinary.com/') && url.includes('/image/upload/'));
}

export function extractCloudinaryPublicId(url?: string | null): string | null {
  if (!url || !isCloudinaryUrl(url)) return null;
  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return null;

  let suffix = url.slice(idx + marker.length);
  const queryIdx = suffix.search(/[?#]/);
  if (queryIdx !== -1) suffix = suffix.slice(0, queryIdx);

  const segments = suffix.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  // Locate explicit version segment (v1234567890) if present
  const versionIdx = segments.findIndex((seg) => /^v\d+$/.test(seg));
  let assetSegments: string[];
  if (versionIdx !== -1 && versionIdx + 1 < segments.length) {
    assetSegments = segments.slice(versionIdx + 1);
  } else {
    // Otherwise skip leading Cloudinary transformation segments
    let startIdx = 0;
    while (
      startIdx < segments.length - 1 &&
      (segments[startIdx].includes(',') ||
        /^(?:f|q|w|h|c|g|e|dpr|ar|b|bo|l|o|r|t|u|x|y)_/.test(segments[startIdx]))
    ) {
      startIdx++;
    }
    assetSegments = segments.slice(startIdx);
  }

  if (assetSegments.length === 0) return null;
  const joined = decodeURIComponent(assetSegments.join('/')).replace(/\.[a-zA-Z0-9]+$/, '');
  return /^[a-zA-Z0-9/_-]+$/.test(joined) ? joined : null;
}

export async function deleteCloudinaryImagesByUrls(
  candidateUrls: Array<string | undefined | null>,
  stillInUseUrls: Array<string | undefined | null>
): Promise<void> {
  const inUseIds = new Set(
    stillInUseUrls
      .map((u) => extractCloudinaryPublicId(u))
      .filter((id): id is string => Boolean(id))
  );

  const toDeleteIds = Array.from(
    new Set(
      candidateUrls
        .map((u) => extractCloudinaryPublicId(u))
        .filter((id): id is string => Boolean(id))
        .filter((id) => !inUseIds.has(id))
    )
  );

  if (toDeleteIds.length === 0) return;

  try {
    const token = await getAdminBearerToken();
    if (!token) return;
    await fetch('/api/cloudinary/destroy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ publicIds: toDeleteIds }),
      keepalive: true,
    });
  } catch {
    // Non-blocking cleanup if offline
  }
}

