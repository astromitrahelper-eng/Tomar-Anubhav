import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');
const PRIMARY_ADMIN_EMAIL = 'astromitrahelper@gmail.com';
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

interface FirebaseConfig {
  apiKey?: string;
  projectId?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseConfig(): FirebaseConfig {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8');
    return JSON.parse(raw) as FirebaseConfig;
  } catch {
    return {};
  }
}

async function verifyFirebaseIdToken(
  idToken: string,
  apiKey: string
): Promise<{ uid: string; email: string; emailVerified: boolean } | null> {
  if (!idToken || !apiKey) return null;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user.email) return null;
    return {
      uid: user.localId,
      email: user.email,
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

async function verifyAdminAccess(
  verifiedUser: { uid: string; email: string; emailVerified: boolean },
  idToken: string,
  fbConfig: FirebaseConfig
): Promise<boolean> {
  if (!verifiedUser.emailVerified) return false;
  if (verifiedUser.email.toLowerCase() === PRIMARY_ADMIN_EMAIL) return true;
  if (!fbConfig.projectId || !fbConfig.firestoreDatabaseId) return false;

  try {
    const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      fbConfig.projectId
    )}/databases/${encodeURIComponent(fbConfig.firestoreDatabaseId)}/documents/admins/${encodeURIComponent(
      verifiedUser.uid
    )}`;
    const res = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '6mb' }));

  const fbConfig = loadFirebaseConfig();
  const firebaseApiKey = fbConfig.apiKey || '';

  // Serve uploaded featured images safely
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

  // Authenticated featured image upload endpoint for Admin / Verified Contributors
  app.post('/api/upload', async (req, res) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const verifiedUser = await verifyFirebaseIdToken(token, firebaseApiKey);
      if (!verifiedUser || !verifiedUser.emailVerified) {
        res.status(401).json({ error: 'Authentication with a verified account is required to upload images.' });
        return;
      }

      const body = req.body as { dataUrl?: unknown; fileName?: unknown };
      if (typeof body.dataUrl !== 'string') {
        res.status(400).json({ error: 'Missing image payload.' });
        return;
      }

      const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body.dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Only PNG, JPEG, and WEBP image uploads are supported.' });
        return;
      }

      const mime = match[1];
      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, 'base64');
      if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
        res.status(400).json({ error: 'Image file must be under 4 MB.' });
        return;
      }

      const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
      const fileId = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const targetPath = path.join(UPLOAD_DIR, fileId);
      fs.writeFileSync(targetPath, buffer);

      res.json({ url: `/uploads/${fileId}` });
    } catch {
      res.status(500).json({ error: 'Failed to process image upload.' });
    }
  });

  // Admin-only AI Shayari Generator endpoint using Gemini API
  app.post('/api/generate-shayari', async (req, res) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const verifiedUser = await verifyFirebaseIdToken(token, firebaseApiKey);
      if (!verifiedUser) {
        res.status(401).json({ error: 'Admin sign-in is required to generate Shayari.' });
        return;
      }

      const isAuthorizedAdmin = await verifyAdminAccess(verifiedUser, token, fbConfig);
      if (!isAuthorizedAdmin) {
        res.status(403).json({ error: 'Administrator access is required for AI generation.' });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Gemini API key is not configured yet. Please configure GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const body = req.body as {
        categoryName?: unknown;
        format?: unknown;
        language?: unknown;
        authorName?: unknown;
        topic?: unknown;
      };

      const categoryName =
        typeof body.categoryName === 'string' ? body.categoryName.trim().slice(0, 80) : 'Love Shayari';
      const format =
        body.format === 'shayari' ||
        body.format === 'poetry' ||
        body.format === 'quotes' ||
        body.format === 'wishes'
          ? body.format
          : 'shayari';
      const language =
        body.language === 'Assamese' || body.language === 'Hindi' || body.language === 'English'
          ? body.language
          : 'Assamese';
      const authorName =
        typeof body.authorName === 'string' && body.authorName.trim()
          ? body.authorName.trim().slice(0, 100)
          : 'Editorial Pen';
      const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 240) : '';

      const scriptInstruction =
        language === 'Assamese'
          ? 'Write the title, content, and excerpt strictly in authentic natural Assamese script (অসমীয়া লিপি).'
          : language === 'Hindi'
            ? 'Write the title, content, and excerpt strictly in natural, lyrical Hindi Devanagari script (हिन्दी देवनागरी).'
            : 'Write the title, content, and excerpt strictly in graceful, literary English.';

      const formatInstruction =
        format === 'shayari'
          ? 'Compose a deeply emotional 4-line Shayari (two couplets) with clean line breaks.'
          : format === 'poetry'
            ? 'Compose an expressive 6-to-8-line original poem with vivid imagery and line breaks.'
            : format === 'quotes'
              ? 'Compose a memorable 2-to-3-line emotional or philosophical quote.'
              : 'Compose a warm, poetic 4-line blessing/wish suitable for sharing with loved ones.';

      const prompt = [
        `Compose an original piece for Tomar Anubhav ("তোমাৰ অনুভৱ — Every Word Has a Feeling").`,
        `Category: ${categoryName}`,
        `Format: ${format}`,
        `Language: ${language}`,
        `Attributed Pen / Author Name: ${authorName}`,
        topic ? `Specific theme/mood requested: ${topic}` : 'Theme: Deeply relatable human emotion fitting the category.',
        scriptInstruction,
        formatInstruction,
        'Ensure it is 100% original, poetic, respectful, and free of clichés or hashtags.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a celebrated multilingual literary poet fluent in Assamese, Hindi, and English. Always return clean JSON matching the requested schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Poetic title in the requested language (under 80 characters).',
              },
              content: {
                type: Type.STRING,
                description: 'The complete verse with newline characters separating each line.',
              },
              excerpt: {
                type: Type.STRING,
                description: 'A short 1-sentence preview snippet under 150 characters.',
              },
              metaTitle: {
                type: Type.STRING,
                description: 'SEO page title under 100 characters ending with | Tomar Anubhav.',
              },
              metaDescription: {
                type: Type.STRING,
                description: 'SEO meta description under 155 characters.',
              },
            },
            required: ['title', 'content', 'excerpt', 'metaTitle', 'metaDescription'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
        return;
      }

      const generated = JSON.parse(rawText) as {
        title?: string;
        content?: string;
        excerpt?: string;
        metaTitle?: string;
        metaDescription?: string;
      };

      res.json({
        title: (generated.title || '').trim(),
        content: (generated.content || '').trim(),
        excerpt: (generated.excerpt || '').trim(),
        metaTitle: (generated.metaTitle || '').trim(),
        metaDescription: (generated.metaDescription || '').trim(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate Shayari.';
      res.status(500).json({ error: msg });
    }
  });

  // Dynamic robots.txt with host-aware sitemap reference
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`
    );
  });

  // Dynamic XML Sitemap
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const routes = [
      '/',
      '/shayari',
      '/love-shayari',
      '/sad-shayari',
      '/romantic-shayari',
      '/friendship-shayari',
      '/life-shayari',
      '/motivational-quotes',
      '/assamese-shayari',
      '/hindi-shayari',
      '/english-poetry',
      '/birthday-wishes',
      '/anniversary-wishes',
      '/about',
      '/contact',
      '/submit',
      '/privacy-policy',
      '/terms-and-conditions',
      '/disclaimer',
      '/copyright-policy',
      '/sitemap',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
      .map((route) => `  <url><loc>${baseUrl}${route}</loc><changefreq>${route === '/' || route === '/shayari' ? 'daily' : 'weekly'}</changefreq><priority>${route === '/' ? '1.0' : '0.8'}</priority></url>`)
      .join('\n')}\n</urlset>\n`;
    res.type('application/xml').send(xml);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tomar Anubhav server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
