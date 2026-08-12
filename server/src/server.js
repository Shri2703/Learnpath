import { env, assertEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';

assertEnv();

async function start() {
  await connectDB();
  // Bind explicitly to 0.0.0.0 — some container platforms (e.g. Railway) route
  // traffic over IPv4 and won't reach a server that only bound to IPv6 `::`,
  // which is what a plain app.listen(port) can default to in some environments.
  app.listen(env.port, '0.0.0.0', () => {
    // eslint-disable-next-line no-console
    console.log(`[server] running on http://0.0.0.0:${env.port} (${env.nodeEnv})`);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[server] failed to start:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  // eslint-disable-next-line no-console
  console.error('[server] Unhandled rejection:', err);
});
