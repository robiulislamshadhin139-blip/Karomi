import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkRateLimit,
  getClientIp,
  requireAdminRequest,
  validateDestroyPublicIds,
  validateUploadPayload,
} from './api/cloudinary/_auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/cloudinary/status', (_req, res) => {
    const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || '';
    const hasSigned = Boolean(
      cloudName && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
    );
    const hasUnsigned = Boolean(
      cloudName &&
        (process.env.CLOUDINARY_UPLOAD_PRESET || process.env.VITE_CLOUDINARY_UPLOAD_PRESET)
    );

    res.json({
      configured: hasSigned || hasUnsigned,
      mode: hasSigned ? 'signed' : hasUnsigned ? 'unsigned' : 'local',
      cloudName: cloudName || null,
    });
  });

  app.post('/api/cloudinary/upload', async (req, res) => {
    const ip = getClientIp(req.headers, req.ip);
    if (!checkRateLimit(`upload:${ip}`, 40, 60 * 1000)) {
      res.status(429).json({ error: 'Too many upload requests. Please wait a minute.' });
      return;
    }

    const authCheck = await requireAdminRequest(req.headers);
    if (authCheck.ok === false) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || '';
    const apiKey = process.env.CLOUDINARY_API_KEY || '';
    const apiSecret = process.env.CLOUDINARY_API_SECRET || '';
    const uploadPreset =
      process.env.CLOUDINARY_UPLOAD_PRESET || process.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';
    const defaultFolder = process.env.CLOUDINARY_FOLDER || 'karomi-store';

    if (!cloudName || (!(apiKey && apiSecret) && !uploadPreset)) {
      res.status(503).json({
        configured: false,
        error: 'Cloudinary environment variables are not configured.',
      });
      return;
    }

    try {
      const body = req.body as Record<string, unknown> | undefined;
      const validation = validateUploadPayload(body, defaultFolder);
      if (validation.ok === false) {
        res.status(validation.status).json({ error: validation.error });
        return;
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
        res.status(502).json({
          error: data.error?.message || 'Cloudinary upload failed.',
        });
        return;
      }

      const optimizedUrl = data.secure_url.includes('/image/upload/')
        ? data.secure_url.replace('/image/upload/', '/image/upload/f_auto,q_auto:good/')
        : data.secure_url;

      res.json({
        url: optimizedUrl,
        publicId: data.public_id,
        width: data.width,
        height: data.height,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload processing failed';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/cloudinary/destroy', async (req, res) => {
    const ip = getClientIp(req.headers, req.ip);
    if (!checkRateLimit(`destroy:${ip}`, 40, 60 * 1000)) {
      res.status(429).json({ error: 'Too many delete requests. Please wait a minute.' });
      return;
    }

    const authCheck = await requireAdminRequest(req.headers);
    if (authCheck.ok === false) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || '';
    const apiKey = process.env.CLOUDINARY_API_KEY || '';
    const apiSecret = process.env.CLOUDINARY_API_SECRET || '';

    if (!cloudName || !apiKey || !apiSecret) {
      res.status(200).json({
        deleted: [],
        skipped: true,
        reason: 'Cloudinary signed credentials are not configured on server.',
      });
      return;
    }

    try {
      const body = req.body as Record<string, unknown> | undefined;
      const uniqueIds = validateDestroyPublicIds(body);

      if (uniqueIds.length === 0) {
        res.status(200).json({ deleted: [] });
        return;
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

      res.json({ deleted, failed });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Destroy processing failed';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
