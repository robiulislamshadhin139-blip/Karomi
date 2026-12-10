import crypto from 'node:crypto';

interface ApiRequest {
  method?: string;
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

  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || '';
  const apiKey = process.env.CLOUDINARY_API_KEY || '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET || '';

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(200).json({
      deleted: [],
      skipped: true,
      reason: 'Cloudinary signed credentials are not configured on server.',
    });
  }

  try {
    const rawBody =
      typeof req.body === 'string' ? JSON.parse(req.body) : (req.body as Record<string, unknown>);
    const rawIds: string[] = [];

    if (typeof rawBody?.publicId === 'string' && rawBody.publicId.trim()) {
      rawIds.push(rawBody.publicId.trim());
    }
    if (Array.isArray(rawBody?.publicIds)) {
      for (const item of rawBody.publicIds) {
        if (typeof item === 'string' && item.trim()) rawIds.push(item.trim());
      }
    }

    const uniqueIds = Array.from(
      new Set(
        rawIds
          .map((id) => id.replace(/^\/+|\/+$/g, ''))
          .filter((id) => /^[a-zA-Z0-9/_-]+$/.test(id))
      )
    ).slice(0, 50);

    if (uniqueIds.length === 0) {
      return res.status(200).json({ deleted: [] });
    }

    const deleted: string[] = [];
    const failed: Array<{ publicId: string; error: string }> = [];

    await Promise.all(
      uniqueIds.map(async (publicId) => {
        try {
          const timestamp = Math.floor(Date.now() / 1000);
          const signString = `invalidate=true&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
          const signature = crypto.createHash('sha1').update(signString).digest('hex');

          const params = new URLSearchParams();
          params.append('public_id', publicId);
          params.append('invalidate', 'true');
          params.append('api_key', apiKey);
          params.append('timestamp', String(timestamp));
          params.append('signature', signature);

          const upstream = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: params.toString(),
            }
          );
          const result = (await upstream.json()) as {
            result?: string;
            error?: { message?: string };
          };

          if (upstream.ok && (result.result === 'ok' || result.result === 'not found')) {
            deleted.push(publicId);
          } else {
            failed.push({
              publicId,
              error: result.error?.message || result.result || 'Destroy failed',
            });
          }
        } catch (err) {
          failed.push({
            publicId,
            error: err instanceof Error ? err.message : 'Destroy request failed',
          });
        }
      })
    );

    return res.status(200).json({ deleted, failed });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Destroy processing failed';
    return res.status(500).json({ error: message });
  }
}
