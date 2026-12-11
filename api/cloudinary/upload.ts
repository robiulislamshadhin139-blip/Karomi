import crypto from 'node:crypto';
import {
  checkRateLimit,
  getClientIp,
  requireAdminRequest,
  validateUploadPayload,
} from './_auth';

interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`upload:${ip}`, 40, 60 * 1000)) {
    return res.status(429).json({ error: 'Too many upload requests. Please wait a minute.' });
  }

  const authCheck = await requireAdminRequest(req.headers);
  if (authCheck.ok === false) {
    return res.status(authCheck.status).json({ error: authCheck.error });
  }

  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || '';
  const apiKey = process.env.CLOUDINARY_API_KEY || '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET || '';
  const uploadPreset =
    process.env.CLOUDINARY_UPLOAD_PRESET || process.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';
  const defaultFolder = process.env.CLOUDINARY_FOLDER || 'karomi-store';

  if (!cloudName || (!(apiKey && apiSecret) && !uploadPreset)) {
    return res.status(503).json({
      configured: false,
      error: 'Cloudinary environment variables are not configured.',
    });
  }

  try {
    const rawBody =
      typeof req.body === 'string' ? JSON.parse(req.body) : (req.body as Record<string, unknown>);
    const validation = validateUploadPayload(rawBody, defaultFolder);
    if (validation.ok === false) {
      return res.status(validation.status).json({ error: validation.error });
    }

    const params = new URLSearchParams();
    params.append('file', validation.image);
    params.append('folder', validation.folder);

    if (apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const signString = `folder=${validation.folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash('sha1').update(signString).digest('hex');

      params.append('api_key', apiKey);
      params.append('timestamp', String(timestamp));
      params.append('signature', signature);
    } else {
      params.append('upload_preset', uploadPreset);
    }

    const upstream = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      }
    );

    const data = (await upstream.json()) as {
      secure_url?: string;
      public_id?: string;
      width?: number;
      height?: number;
      error?: { message?: string };
    };

    if (!upstream.ok || !data.secure_url) {
      return res.status(502).json({
        error: data.error?.message || 'Cloudinary upload failed.',
      });
    }

    const optimizedUrl = data.secure_url.includes('/image/upload/')
      ? data.secure_url.replace('/image/upload/', '/image/upload/f_auto,q_auto:good/')
      : data.secure_url;

    return res.status(200).json({
      url: optimizedUrl,
      publicId: data.public_id,
      width: data.width,
      height: data.height,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload processing failed';
    return res.status(500).json({ error: message });
  }
}
