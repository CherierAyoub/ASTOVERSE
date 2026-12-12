import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import participantRoutes from './routes/participant.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Site root = the folder that holds index.html, css/, js/, assets/ (one level above backend/)
const SITE_ROOT = path.resolve(__dirname, '..', '..');
const APP_BUILD_DIR = path.join(SITE_ROOT, 'organizer-console', 'dist');

// ONLY these are ever served as static files. Everything else in the project folder
// (files/ with the organizer answer key, backend/, docs/, hints/, challenge-content.*,
// retrieval data) is unreachable over HTTP. Participant-facing hints and the CSV are
// delivered through authenticated, phase-gated API routes instead.
const PUBLIC_DIRS = ['css', 'js', 'assets'];

export function createApp() {
  const app = express();

  app.use(helmet({
    contentSecurityPolicy: false,
  }));

  const allowedOrigin = process.env.FRONTEND_ORIGIN || 'http://127.0.0.1:5173';
  app.use(cors({
    origin: [allowedOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  }));

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, service: 'astrodetective-api', serverNow: new Date().toISOString() });
  });

  app.use('/api', authRoutes);
  app.use('/api', participantRoutes);
  app.use('/api/admin', adminRoutes);

  // Vercel serves generated public/ files from its CDN. Keep Express static
  // serving for local and single-server deployments only.
  if (!process.env.VERCEL) {
    for (const dir of PUBLIC_DIRS) {
      app.use(`/${dir}`, express.static(path.join(SITE_ROOT, dir), { index: false, dotfiles: 'ignore' }));
    }
    app.use('/app-ui', express.static(APP_BUILD_DIR, { index: false, dotfiles: 'ignore' }));
    app.get('/', (req, res) => res.sendFile(path.join(SITE_ROOT, 'index.html')));
    app.get('/index.html', (req, res) => res.sendFile(path.join(SITE_ROOT, 'index.html')));
    app.get(/^\/admin(?:\/.*)?$/, (req, res) => {
      res.sendFile(path.join(APP_BUILD_DIR, 'index.html'), (err) => {
        if (err && !res.headersSent) {
          res.status(503).type('text').send('Organizer console is not built yet. Run npm run build in organizer-console.');
        }
      });
    });
  }

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

  app.use((err, req, res, _next) => {
    console.error('[API Error]', err?.message || err);
    res.status(err?.status || 500).json({ error: 'Internal server error.' });
  });

  return app;
}
