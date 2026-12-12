import 'dotenv/config';
import { createApp } from './app.js';
import { loadParticipantRows, loadTpfStamps } from './services/dataset.js';

const PORT = Number(process.env.PORT) || 4000;
const app = createApp();

try {
  const rows = loadParticipantRows();
  const tpf = loadTpfStamps();
  console.log(`[Data] Preloaded ${rows.length} participant light-curve rows and ${Object.keys(tpf).length} TPF quarter stamps.`);
} catch (err) {
  console.error('[Data] Failed to preload dataset:', err.message);
}

app.listen(PORT, process.env.HOST || '0.0.0.0', () => {
  console.log(`[ASTRODETECTIVE API] Listening on http://127.0.0.1:${PORT}`);
});
