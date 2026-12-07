import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const PORT = Number(process.env.PORT || 3000);
const ADMIN_EMAIL = 'weblopk96@gmail.com';
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_DATA_URI_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i;
const BASE64_BODY_RE = /^[A-Za-z0-9+/=\r\n]+$/;

interface FirebaseAppletConfig {
  projectId?: string;
}

function loadFirebaseProjectId(): string {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) return '';
  try {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseAppletConfig;
    return typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
  } catch {
    return '';
  }
}

const projectId = loadFirebaseProjectId();
const adminApp =
  projectId && projectId !== 'remixed-project-id'
    ? getApps().length > 0
      ? getApp()
      : initializeApp({ projectId })
    : null;

function sanitizeFilename(raw: unknown): string {
  if (typeof raw !== 'string') return 'weblopk-project';
  const base = raw
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return base || 'weblopk-project';
}

function sanitizeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

async function verifyStudioAdminToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!adminApp) {
    res.status(503).json({ error: 'Authentication service is not configured.' });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing admin authorization token.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Empty authorization token.' });
    return;
  }

  try {
    const decoded = await getAuth(adminApp).verifyIdToken(idToken);
    const email = typeof decoded.email === 'string' ? decoded.email.toLowerCase() : '';
    if (email !== ADMIN_EMAIL || decoded.email_verified !== true) {
      res.status(403).json({ error: 'Only the verified studio admin can upload assets.' });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired admin session token.' });
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16mb' }));

  app.post('/api/upload-image', verifyStudioAdminToken, async (req: Request, res: Response) => {
    const apiKey = process.env.IMGBB_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'ImgBB upload is not configured yet. Add IMGBB_API_KEY in environment secrets, or paste an image URL directly.',
      });
      return;
    }

    const body = req.body as { imageBase64?: unknown; filename?: unknown } | undefined;
    const rawImage = body?.imageBase64;
    if (typeof rawImage !== 'string' || !rawImage.trim()) {
      res.status(400).json({ error: 'No image data provided.' });
      return;
    }

    let cleanBase64 = rawImage.trim();
    if (cleanBase64.startsWith('data:')) {
      if (!ALLOWED_DATA_URI_RE.test(cleanBase64)) {
        res.status(400).json({
          error: 'Only PNG, JPEG, WebP, or GIF images are supported.',
        });
        return;
      }
      cleanBase64 = cleanBase64.replace(ALLOWED_DATA_URI_RE, '');
    }

    if (!BASE64_BODY_RE.test(cleanBase64)) {
      res.status(400).json({ error: 'Invalid base64 image payload.' });
      return;
    }

    const decodedBuffer = Buffer.from(cleanBase64, 'base64');
    if (decodedBuffer.byteLength === 0 || decodedBuffer.byteLength > MAX_IMAGE_BYTES) {
      res.status(413).json({ error: 'Image must be 10 MB or smaller.' });
      return;
    }

    const filename = sanitizeFilename(body?.filename);

    try {
      const formParams = new URLSearchParams();
      formParams.set('key', apiKey);
      formParams.set('image', cleanBase64.replace(/\s+/g, ''));
      formParams.set('name', filename);

      const upstream = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formParams.toString(),
        signal: AbortSignal.timeout(20000),
      });

      const payload = (await upstream.json().catch(() => null)) as {
        success?: boolean;
        data?: { url?: unknown; display_url?: unknown };
        error?: { message?: unknown };
      } | null;

      if (!upstream.ok || !payload?.success) {
        const msg =
          typeof payload?.error?.message === 'string'
            ? payload.error.message
            : 'ImgBB rejected the image upload.';
        res.status(502).json({ error: msg });
        return;
      }

      const hostedUrl =
        sanitizeHttpsUrl(payload.data?.url) || sanitizeHttpsUrl(payload.data?.display_url);

      if (!hostedUrl) {
        res.status(502).json({ error: 'ImgBB did not return a valid image URL.' });
        return;
      }

      res.json({ imageUrl: hostedUrl });
    } catch {
      res.status(502).json({ error: 'Unable to reach ImgBB upload service right now.' });
    }
  });

  const BLOCKED_LINK_TERMS = [
    'pornhub', 'xvideos', 'xnxx', 'redtube', 'youporn', 'brazzers', 'xhamster', 'chaturbate',
    'onlyfans', 'spankbang', 'eporner', 'tube8', 'hentai', 'nsfw', 'porn', 'xxx',
    'bet365', '1xbet', 'betway', 'draftkings', 'fanduel', 'stake.com', 'roobet', 'pokerstars',
    '888casino', 'betmgm', 'bovada', 'casino', 'gambling', 'slots', 'sportsbook', 'lottery',
  ];

  function isBlockedDomainUrl(parsed: URL): boolean {
    const target = `${parsed.hostname}${parsed.pathname}`.toLowerCase();
    return BLOCKED_LINK_TERMS.some((term) => target.includes(term));
  }

  function isPrivateOrLocalHostname(hostname: string): boolean {
    const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '0.0.0.0' ||
      h === '::1' ||
      h.endsWith('.local') ||
      h.endsWith('.internal') ||
      h.startsWith('10.') ||
      h.startsWith('192.168.') ||
      h.startsWith('169.254.')
    ) {
      return true;
    }
    const match172 = /^172\.(\d+)\./.exec(h);
    if (match172) {
      const second = Number(match172[1]);
      if (second >= 16 && second <= 31) return true;
    }
    return false;
  }

  function decodeHtmlEntities(str: string): string {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  function extractMetaTag(html: string, key: string): string {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`, 'i');
    const m1 = re1.exec(html);
    if (m1?.[1]) return decodeHtmlEntities(m1[1]);
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`, 'i');
    const m2 = re2.exec(html);
    if (m2?.[1]) return decodeHtmlEntities(m2[1]);
    return '';
  }

  app.get('/api/link-preview', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const cleanUrl = sanitizeHttpsUrl(rawUrl);
    if (!cleanUrl) {
      res.status(400).json({ error: 'Invalid URL' });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(cleanUrl);
    } catch {
      res.status(400).json({ error: 'Invalid URL' });
      return;
    }

    if (isBlockedDomainUrl(parsed)) {
      res.json({ blocked: true, reason: 'Adult content or gambling website link detected and blocked.' });
      return;
    }

    if (isPrivateOrLocalHostname(parsed.hostname)) {
      res.status(400).json({ error: 'Private network URLs cannot be previewed.' });
      return;
    }

    try {
      const upstream = await fetch(cleanUrl, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          'User-Agent': 'weblopk-link-preview/1.0',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(5000),
      });

      const finalUrl = sanitizeHttpsUrl(upstream.url) || cleanUrl;
      const finalParsed = new URL(finalUrl);
      if (isBlockedDomainUrl(finalParsed)) {
        res.json({ blocked: true, reason: 'Redirected to an adult or gambling site and blocked.' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) {
        res.json({
          blocked: false,
          url: finalUrl,
          hostname: finalParsed.hostname,
          title: finalParsed.hostname,
          description: finalUrl,
          image: '',
          favicon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(finalParsed.hostname)}&sz=64`,
        });
        return;
      }

      const html = (await upstream.text()).slice(0, 150_000);
      const titleMatch = /<title[^>]*>([^<]+)<\/title>/i.exec(html);
      const rawTitle =
        extractMetaTag(html, 'og:title') ||
        extractMetaTag(html, 'twitter:title') ||
        (titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]) : '') ||
        finalParsed.hostname;

      const rawDesc =
        extractMetaTag(html, 'og:description') ||
        extractMetaTag(html, 'twitter:description') ||
        extractMetaTag(html, 'description') ||
        '';

      let rawImg = extractMetaTag(html, 'og:image') || extractMetaTag(html, 'twitter:image') || '';
      if (rawImg && !rawImg.startsWith('http')) {
        try {
          rawImg = new URL(rawImg, finalUrl).toString();
        } catch {
          rawImg = '';
        }
      }

      res.json({
        blocked: false,
        url: finalUrl,
        hostname: finalParsed.hostname,
        title: rawTitle.slice(0, 140),
        description: rawDesc.slice(0, 240),
        image: sanitizeHttpsUrl(rawImg) || '',
        favicon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(finalParsed.hostname)}&sz=64`,
      });
    } catch {
      res.json({
        blocked: false,
        url: cleanUrl,
        hostname: parsed.hostname,
        title: parsed.hostname,
        description: cleanUrl,
        image: '',
        favicon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`,
      });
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
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
