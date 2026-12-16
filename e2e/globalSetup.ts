import { type ChildProcess, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
import path from 'node:path';

const APP_PORT = 4173;
const API_PORT = 4100;
const APP_URL = `http://localhost:${APP_PORT}`;
const API_URL = `http://localhost:${API_PORT}`;

const children: ChildProcess[] = [];

const waitFor = async (url: string, { name, child }: { name: string; child: ChildProcess }) => {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`${name} stopped before it was ready`);
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }
  throw new Error(`${name} did not start within 90 seconds`);
};

const start = ({
  cwd,
  args,
  env
}: {
  cwd: string;
  args: string[];
  env: Record<string, string>;
}) => {
  const child = spawn(process.execPath, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'inherit', 'inherit']
  });
  children.push(child);
  return child;
};

/*
 * Starts what the browser test needs: an in-memory MongoDB replica set (the API's transactions need
 * one), the API from the checkout in API_DIR against it, and the built app served by `vite preview`
 * with its /graphql proxy pointed at that API. Nothing here reads or writes a real database: the
 * API's own settings are set for this run only, and the replica set lives in memory.
 */
export default async () => {
  const apiDir = process.env.API_DIR && path.resolve(process.env.API_DIR);
  if (!apiDir || !fs.existsSync(path.join(apiDir, 'server.ts'))) {
    throw new Error('Set API_DIR to a checkout of Money-Manager-API (with npm ci run in it)');
  }
  if (!fs.existsSync('build/index.html')) {
    throw new Error('The app is not built: run `npm run build` first');
  }

  // The API's own copy of mongodb-memory-server, so the version matches what its tests use
  const apiRequire = createRequire(path.join(apiDir, 'package.json'));
  const { MongoMemoryReplSet } = apiRequire('mongodb-memory-server') as {
    MongoMemoryReplSet: {
      create: (options: object) => Promise<{ getUri: () => string; stop: () => Promise<unknown> }>;
    };
  };
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = replSet.getUri();
  // The test writes how far to move the API's clock into this file: see e2e/apiClock.cjs
  const clockDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mm-e2e-'));
  const clockFile = path.join(clockDir, 'offset');
  fs.writeFileSync(clockFile, '0');
  process.env.E2E_CLOCK_FILE = clockFile;
  const stopAll = async () => {
    for (const child of children) child.kill();
    await replSet.stop();
    fs.rmSync(clockDir, { recursive: true, force: true });
  };

  try {
    const api = start({
      cwd: apiDir,
      args: [path.join(apiDir, 'node_modules', 'tsx', 'dist', 'cli.mjs'), 'server.ts'],
      env: {
        NODE_ENV: 'development',
        // The API runs under tsx, which loads graphql as CommonJS while Apollo Server 6 gets the ES
        // module build; without this flag there are two copies and the API fails at start
        NODE_OPTIONS: `--require "${path.resolve('e2e/apiClock.cjs').replaceAll('\\', '/')}" --no-experimental-require-module`,
        E2E_CLOCK_FILE: clockFile,
        PORT: String(API_PORT),
        // Both names, so whichever the API picks is the in-memory one
        MONGODB_DEV_CONNECTION_STRING: uri,
        MONGODB_CONNECTION_STRING: uri,
        JWT_KEY: 'e2e-throwaway-key-not-used-anywhere-else',
        CLIENT_URL: APP_URL,
        CORS_ORIGINS: '',
        TRUST_PROXY: '',
        SMTP_HOST: '',
        SMTP_USER: '',
        SMTP_PASS: '',
        // No call to gov.uk: payday moves for weekends only
        BANK_HOLIDAYS_URL: '',
        LOG_LEVEL: 'warn'
      }
    });
    await waitFor(`${API_URL}/graphql`, { name: 'The API', child: api });

    const app = start({
      cwd: process.cwd(),
      args: [
        path.join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js'),
        'preview',
        '--port',
        String(APP_PORT),
        '--strictPort'
      ],
      env: { API_PROXY_TARGET: API_URL }
    });
    await waitFor(APP_URL, { name: 'The app', child: app });

    return stopAll;
  } catch (error) {
    // Playwright doesn't run the teardown when setup fails, so nothing is left running
    await stopAll();
    throw error;
  }
};
