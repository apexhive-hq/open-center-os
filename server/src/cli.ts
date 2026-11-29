#!/usr/bin/env node
import { join } from 'node:path';
import { APP_VERSION, createOpenCenterServer, loadOrCreateSessionSecret } from './app.js';
import { OpenCenterDb } from './db.js';
import { seedDemoData } from './seed.js';

function readFlag(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

function main() {
  const args = process.argv.slice(2);
  const sub = args[0];

  if (sub === 'help' || sub === '--help' || sub === '-h') {
    console.log(`open-center-os v${APP_VERSION} — Self-Hosted Multi-Branch Operations ERP (MIT)

Usage:
  open-center-os serve [--host 127.0.0.1] [--port 3800] [--data-dir ./data] [--seed] [--admin-password <pw>]
`);
    return;
  }

  const host = readFlag(args, '--host') || '127.0.0.1';
  const port = Number(readFlag(args, '--port') || '3800');
  const dataDir = readFlag(args, '--data-dir') || process.env.OPENCENTER_DATA_DIR || './data';
  const shouldSeed = args.includes('--seed') || process.env.DEV_SEED === 'true';
  const adminPassword = readFlag(args, '--admin-password') || process.env.OPENCENTER_ADMIN_PASSWORD;
  const dbPath = join(dataDir, 'open-center.sqlite');

  try {
    process.umask(0o077);
  } catch {
    // Ignore on platforms where umask is restricted
  }
  const db = new OpenCenterDb(dbPath);
  let seeded = false;
  if (shouldSeed) {
    seeded = seedDemoData(db);
  }
  const hasEnvSessionSecret = Boolean(process.env.OPENCENTER_SESSION_SECRET?.trim());
  const sessionSecret = loadOrCreateSessionSecret(dataDir);
  const server = createOpenCenterServer({ db, adminPassword, sessionSecret });

  server.listen(port, host, () => {
    console.log(
      `open-center-os MIT server listening on http://${host}:${port} (v${APP_VERSION}, db: ${dbPath}${seeded ? ', seeded' : ''})`
    );
    if (hasEnvSessionSecret) {
      console.log(
        'Using OPENCENTER_SESSION_SECRET from environment (persisted to session.secret; keep it consistent across restarts).'
      );
    }
    if (server.generatedPasswordUsed) {
      console.log(`Generated one-time Admin password (set OPENCENTER_ADMIN_PASSWORD to override): ${server.adminPassword}`);
    }
  });

  const shutdown = () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();
