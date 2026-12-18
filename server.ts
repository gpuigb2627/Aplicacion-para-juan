import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

interface YtCandidate {
  id: string;
  dur: number;
}

function parseDurationText(txt?: string): number {
  if (!txt) return 0;
  const parts = txt.split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
  if (parts.length === 3) {
    return (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
  }
  return 0;
}

function collectVideoRenderers(
  node: unknown,
  out: Array<{ videoId?: string; lengthText?: { simpleText?: string } }> = [],
): Array<{ videoId?: string; lengthText?: { simpleText?: string } }> {
  if (!node || typeof node !== 'object') return out;
  const record = node as Record<string, unknown>;
  if (record.videoRenderer && typeof record.videoRenderer === 'object') {
    out.push(record.videoRenderer as { videoId?: string; lengthText?: { simpleText?: string } });
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      collectVideoRenderers(item, out);
    }
  } else {
    for (const key of Object.keys(record)) {
      collectVideoRenderers(record[key], out);
    }
  }
  return out;
}

async function resolveYouTubeTrack(queryText: string): Promise<{
  youtubeId?: string;
  backupYoutubeId?: string;
  durationSec?: number;
}> {
  const q = `${queryText.trim()} official audio`;
  const ytRes = await fetch(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
    {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
    },
  );
  if (!ytRes.ok) return {};
  const html = await ytRes.text();
  const dataMatch = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  const candidates: YtCandidate[] = [];

  if (dataMatch && dataMatch[1]) {
    try {
      const parsed = JSON.parse(dataMatch[1]) as unknown;
      const renderers = collectVideoRenderers(parsed);
      for (const r of renderers) {
        if (!r.videoId || !/^[a-zA-Z0-9_-]{11}$/.test(r.videoId)) continue;
        const dur = parseDurationText(r.lengthText?.simpleText);
        if (dur >= 90 && dur <= 600 && !candidates.some((c) => c.id === r.videoId)) {
          candidates.push({ id: r.videoId, dur });
        }
        if (candidates.length >= 5) break;
      }
    } catch {
      // ignore parse fallback
    }
  }

  const verified: YtCandidate[] = [];
  for (const c of candidates) {
    try {
      const oe = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${c.id}&format=json`,
      );
      if (oe.ok) {
        verified.push(c);
      }
      if (verified.length >= 2) break;
    } catch {
      // skip unreachable candidate
    }
  }

  const primary = verified[0] ?? candidates[0];
  const backup = verified[1] ?? candidates[1];
  return {
    youtubeId: primary?.id,
    backupYoutubeId: backup?.id,
    durationSec: primary?.dur,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/yt-resolve', async (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!rawQ || rawQ.length > 160) {
      res.status(400).json({ error: 'Consulta inválida' });
      return;
    }
    try {
      const resolved = await resolveYouTubeTrack(rawQ);
      res.json(resolved);
    } catch (err) {
      console.error('YT resolve error:', err);
      res.status(502).json({ error: 'No se pudo resolver el audio completo' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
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
        res.status(404).send('Not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
