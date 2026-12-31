import crypto from 'crypto';
import express from 'express';
import JSZip from 'jszip';
import path from 'path';
import { execSync } from 'child_process';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { generateAndroidProjectFiles } from './src/data/androidProjectFiles';
import type { KeyboardConfig } from './src/types/keyboard';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function commandExists(cmd: string): boolean {
  try {
    execSync(`which ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '6mb' }));

  app.get('/api/build-capabilities', (_req, res) => {
    const hasJava = commandExists('java') && commandExists('javac');
    const hasGradle = commandExists('gradle');
    const hasAndroidSdk = Boolean(process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT);
    res.json({
      canCompileApkLocally: hasJava && hasGradle && hasAndroidSdk,
      hasJava,
      hasGradle,
      hasAndroidSdk,
      nodeVersion: process.version,
    });
  });

  app.get('/api/gifs', async (req, res) => {
    const query = String(req.query.q || '').trim().slice(0, 80);
    const limit = Math.min(24, Math.max(4, Number(req.query.limit) || 16));
    const tenorKey = process.env.TENOR_API_KEY;
    const giphyKey = process.env.GIPHY_API_KEY;

    try {
      if (tenorKey) {
        const endpoint = query
          ? 'https://tenor.googleapis.com/v2/search'
          : 'https://tenor.googleapis.com/v2/featured';
        const params = new URLSearchParams({
          key: tenorKey,
          client_key: 'my_keyboard_app',
          limit: String(limit),
          media_filter: 'gif,tinygif',
        });
        if (query) params.set('q', query);
        const resp = await fetch(`${endpoint}?${params.toString()}`, { signal: AbortSignal.timeout(6000) });
        if (!resp.ok) {
          res.json({ source: 'none', items: [] });
          return;
        }
        const data = (await resp.json()) as {
          results?: {
            id: string;
            title?: string;
            content_description?: string;
            media_formats?: {
              gif?: { url?: string };
              tinygif?: { url?: string };
            };
          }[];
        };
        const items = (data.results ?? [])
          .map((r) => ({
            id: String(r.id),
            title: String(r.title || r.content_description || 'GIF').slice(0, 60),
            url: r.media_formats?.gif?.url || r.media_formats?.tinygif?.url || '',
            previewUrl: r.media_formats?.tinygif?.url || r.media_formats?.gif?.url || '',
          }))
          .filter((item) => item.url.startsWith('https://'));
        res.json({ source: 'tenor', items });
        return;
      }

      if (giphyKey) {
        const endpoint = query
          ? 'https://api.giphy.com/v1/gifs/search'
          : 'https://api.giphy.com/v1/gifs/trending';
        const params = new URLSearchParams({
          api_key: giphyKey,
          limit: String(limit),
          rating: 'pg-13',
        });
        if (query) params.set('q', query);
        const resp = await fetch(`${endpoint}?${params.toString()}`, { signal: AbortSignal.timeout(6000) });
        if (!resp.ok) {
          res.json({ source: 'none', items: [] });
          return;
        }
        const data = (await resp.json()) as {
          data?: {
            id: string;
            title?: string;
            images?: {
              fixed_width_small?: { url?: string };
              fixed_width?: { url?: string };
            };
          }[];
        };
        const items = (data.data ?? [])
          .map((g) => ({
            id: String(g.id),
            title: String(g.title || 'GIF').slice(0, 60),
            url: g.images?.fixed_width?.url || g.images?.fixed_width_small?.url || '',
            previewUrl: g.images?.fixed_width_small?.url || g.images?.fixed_width?.url || '',
          }))
          .filter((item) => item.url.startsWith('https://'));
        res.json({ source: 'giphy', items });
        return;
      }

      res.json({ source: 'none', items: [] });
    } catch {
      res.json({ source: 'none', items: [] });
    }
  });

  app.post('/api/ai-generate', async (req, res) => {
    try {
      const mode = String(req.body?.mode || 'reply').trim();
      const inputText = String(req.body?.text || '').trim();
      const targetLanguage = String(req.body?.language || 'English').trim();

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Gemini API key is not configured. Check Settings > Secrets.',
        });
        return;
      }

      if (!inputText && mode !== 'reply') {
        res.status(400).json({ error: 'Type a short message or prompt first.' });
        return;
      }

      const safeText = inputText.slice(0, 600);

      let systemInstruction =
        'You are a concise mobile keyboard writing assistant. Output only the requested short message text with no quotes, markdown, or explanations.';
      let userPrompt = safeText;

      switch (mode) {
        case 'reply':
          systemInstruction =
            `You are a fast mobile keyboard smart-reply generator. Respond in ${targetLanguage}. Return concise, natural, send-ready short replies.`;
          userPrompt = safeText
            ? `Write 3 short reply options to: "${safeText}"`
            : 'Write 3 short, friendly everyday greeting replies.';
          break;
        case 'polish':
          systemInstruction =
            `Fix spelling, grammar, and punctuation cleanly in ${targetLanguage}. Keep the original meaning and tone. Return only the corrected text.`;
          userPrompt = safeText;
          break;
        case 'shorten':
          systemInstruction =
            `Rewrite this message to be much shorter and punchier (under 15 words) in ${targetLanguage}. Return only the shortened text.`;
          userPrompt = safeText;
          break;
        case 'casual':
          systemInstruction =
            `Rewrite this message in a warm, casual texting tone in ${targetLanguage}. Return only the rewritten text.`;
          userPrompt = safeText;
          break;
        case 'formal':
          systemInstruction =
            `Rewrite this message in a polite, professional tone in ${targetLanguage}. Return only the rewritten text.`;
          userPrompt = safeText;
          break;
        case 'translate':
          systemInstruction =
            `Translate this short message naturally into ${targetLanguage}. Return only the translated text.`;
          userPrompt = safeText;
          break;
        case 'expand':
          systemInstruction =
            `Turn this brief note into a clear, friendly 1–2 sentence message in ${targetLanguage}. Return only the message.`;
          userPrompt = safeText;
          break;
        default:
          systemInstruction =
            `Generate a concise, send-ready short text (1–2 sentences max) in ${targetLanguage} matching the user's request. Return only the message text.`;
          userPrompt = safeText;
          break;
      }

      if (mode === 'reply') {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: userPrompt,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'minimal' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                suggestions: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['suggestions'],
            },
          },
        });

        const raw = interaction.output_text?.trim() || '{"suggestions":[]}';
        const parsed = JSON.parse(raw) as { suggestions?: string[] };
        const suggestions = (parsed.suggestions ?? []).filter(Boolean).slice(0, 3);
        res.json({ suggestions });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: 'No text was returned by the model.' });
        return;
      }
      res.json({ suggestions: [text] });
    } catch (err) {
      console.error('AI generate error:', err);
      const message = err instanceof Error ? err.message : 'Short text generation failed.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/export-android-project', async (req, res) => {
    try {
      const config = req.body?.config as KeyboardConfig | undefined;
      if (!config || !config.colors || !config.primaryLanguage) {
        res.status(400).json({ error: 'Invalid keyboard configuration payload.' });
        return;
      }

      const files = generateAndroidProjectFiles(config);
      const zip = new JSZip();

      for (const [relativePath, content] of Object.entries(files)) {
        zip.file(relativePath, content);
      }

      // Bundle the generated glowing MK app icon inside the Android project
      try {
        const fs = await import('fs');
        const iconPath = path.resolve(process.cwd(), 'src/assets/images/mk_glowing_icon_1797747797422.jpg');
        if (fs.existsSync(iconPath)) {
          zip.file('app/src/main/res/drawable-nodpi/mk_app_icon.jpg', fs.readFileSync(iconPath));
        }
      } catch {
        // Vector adaptive icons remain bundled even if raster read fails
      }

      // If the user uploaded a custom background image data URL, bundle it as a real drawable asset
      if (config.backgroundImage && config.backgroundImage.startsWith('data:image/')) {
        const match = config.backgroundImage.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
        if (match) {
          const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
          zip.file(`app/src/main/assets/custom_bg.${ext}`, match[2], { base64: true });
        }
      }

      const zipBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      const sha256 = crypto.createHash('sha256').update(zipBuffer).digest('hex');

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="my-keyboard-android-project.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.setHeader('X-Archive-Sha256', sha256);
      res.setHeader('X-Archive-File-Count', String(Object.keys(files).length));
      res.setHeader('Access-Control-Expose-Headers', 'X-Archive-Sha256, X-Archive-File-Count, Content-Length');
      res.status(200).send(zipBuffer);
    } catch (err) {
      console.error('ZIP export failed:', err);
      res.status(500).json({ error: 'Failed to generate Android project archive.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    process.env.DISABLE_HMR = 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });

    // Prevent Vite 8's @vite/client from opening a failing HMR WebSocket to port 24678
    // in environments where HMR WebSockets are disabled.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const [pathname, search] = url.split('?');
  return pathname + '?' + queryToInject + (search ? '&' + search : '');
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    decline: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`My Keyboard listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
