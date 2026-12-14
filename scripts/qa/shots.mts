/*
 * Screenshots for visual QA and pull requests. Reads a shot list and saves a PNG per shot, plus a
 * report.json with console errors and any sideways overflow (the app must fit 375px).
 *
 *   npm run shots -- docs/specs/<slug>/shots.json
 *
 * Mock mode (the default) runs against `npm run start:mock` on port 5174: the in-memory fake API,
 * already signed in, with ?mock=<scenario> for other states (see src/dev/mockClient.ts).
 * Api mode runs against `npm run start:local` on 5173 and signs in with MM_QA_EMAIL and
 * MM_QA_PASSWORD from .env.local.
 *
 * Shot list:
 * {
 *   "out": "docs/specs/<slug>/screenshots",
 *   "mode": "mock",
 *   "shots": [
 *     { "name": "debts-mobile-dark", "path": "/debts", "mock": "debts", "viewport": "mobile",
 *       "theme": "dark", "fullPage": true,
 *       "steps": [{ "click": "role=button[name='Add debt']" }, { "wait": "role=dialog" }] }
 *   ]
 * }
 * Steps: click, hover, fill (with value), press (a key), wait (a selector or milliseconds).
 * Selectors are Playwright selectors, e.g. "role=button[name='Save']" or "text=Payday".
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright';

type Step =
  | { click: string }
  | { hover: string }
  | { fill: string; value: string }
  | { press: string }
  | { wait: string | number };

interface Shot {
  name: string;
  path: string;
  mock?: string;
  viewport?: 'desktop' | 'mobile' | { width: number; height: number };
  theme?: 'dark' | 'light';
  fullPage?: boolean;
  // Shots use reduced motion so pages are in their finished state; false plays animations
  reducedMotion?: boolean;
  steps?: Step[];
}

interface ShotList {
  out: string;
  mode?: 'mock' | 'api';
  baseUrl?: string;
  shots: Shot[];
}

interface ShotResult {
  name: string;
  file?: string;
  consoleErrors: string[];
  overflowPx: number;
  error?: string;
}

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  // iPhone SE, the narrowest screen the app supports
  mobile: {
    viewport: { width: 375, height: 667 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  }
} satisfies Record<string, BrowserContextOptions>;

const listPath = process.argv[2];
if (!listPath) {
  console.error('Usage: npm run shots -- <shots.json>');
  process.exit(1);
}

const list: ShotList = JSON.parse(fs.readFileSync(listPath, 'utf8'));
const mode = list.mode ?? 'mock';
const baseUrl =
  list.baseUrl ?? (mode === 'mock' ? 'http://localhost:5174' : 'http://localhost:5173');
const outDir = path.resolve(list.out);
fs.mkdirSync(outDir, { recursive: true });

const contextOptions = (shot: Shot): BrowserContextOptions => {
  const size = shot.viewport ?? 'desktop';
  return {
    ...(typeof size === 'string' ? VIEWPORTS[size] : { viewport: size }),
    reducedMotion: shot.reducedMotion === false ? 'no-preference' : 'reduce'
  };
};

// Signs in once through the form and keeps the session for every shot
const signIn = async (browser: Browser) => {
  const email = process.env.MM_QA_EMAIL;
  const password = process.env.MM_QA_PASSWORD;
  if (!email || !password) throw new Error('Set MM_QA_EMAIL and MM_QA_PASSWORD in .env.local');

  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${baseUrl}/sign-in`);
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(url => !url.pathname.startsWith('/sign-in'));
  const state = await context.storageState();
  await context.close();
  return state;
};

const runStep = async (page: Page, step: Step) => {
  if ('click' in step) await page.locator(step.click).first().click();
  else if ('hover' in step) await page.locator(step.hover).first().hover();
  else if ('fill' in step) await page.locator(step.fill).first().fill(step.value);
  else if ('press' in step) await page.keyboard.press(step.press);
  else if (typeof step.wait === 'number') await page.waitForTimeout(step.wait);
  else await page.locator(step.wait).first().waitFor();
};

/*
 * App pages scroll inside the app shell, not the document, so Playwright's fullPage sees one
 * screen. Grow the window by however much the deepest scroller hides instead. Pages that scroll the
 * document, like the landing page, are caught by fullPage itself.
 */
const growToContent = async (page: Page) => {
  const hidden = await page.evaluate(() =>
    Math.max(
      0,
      ...[...document.querySelectorAll<HTMLElement>('*')]
        .filter(el => /auto|scroll/.test(getComputedStyle(el).overflowY))
        .map(el => el.scrollHeight - el.clientHeight)
    )
  );
  const size = page.viewportSize();
  if (size && hidden > 0) {
    await page.setViewportSize({ width: size.width, height: size.height + hidden });
    await page.waitForTimeout(200);
  }
};

const shoot = async (
  browser: Browser,
  { shot, storageState }: { shot: Shot; storageState?: Awaited<ReturnType<typeof signIn>> }
) => {
  const result: ShotResult = { name: shot.name, consoleErrors: [], overflowPx: 0 };
  const context = await browser.newContext({ ...contextOptions(shot), storageState });
  const page = await context.newPage();
  // The app keeps its own theme choice (mm-prefs, read by index.html), so set it before load
  await page.addInitScript(theme => {
    localStorage.setItem('mm-prefs', JSON.stringify({ state: { theme }, version: 1 }));
  }, shot.theme ?? 'dark');
  page.on('console', message => {
    if (message.type() === 'error') result.consoleErrors.push(message.text());
  });
  page.on('pageerror', error => result.consoleErrors.push(error.message));

  try {
    const url = new URL(shot.path, baseUrl);
    if (mode === 'mock' && shot.mock) url.searchParams.set('mock', shot.mock);
    await page.goto(url.toString());
    await page.waitForLoadState('networkidle');
    for (const step of shot.steps ?? []) {
      await runStep(page, step);
    }
    // Let fonts, logos and any settle-in finish
    await page.waitForTimeout(400);
    result.overflowPx = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    if (shot.fullPage) await growToContent(page);
    result.file = path.join(outDir, `${shot.name}.png`);
    await page.screenshot({ path: result.file, fullPage: Boolean(shot.fullPage) });
  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
  } finally {
    await context.close();
  }
  return result;
};

const browser = await chromium.launch();
const results: ShotResult[] = [];
try {
  const storageState = mode === 'api' ? await signIn(browser) : undefined;
  for (const shot of list.shots) {
    results.push(await shoot(browser, { shot, storageState }));
  }
} finally {
  await browser.close();
}

fs.writeFileSync(path.join(outDir, 'report.json'), `${JSON.stringify(results, null, 2)}\n`);
for (const r of results) {
  const notes = [
    r.error && `FAILED: ${r.error}`,
    r.overflowPx > 0 && `overflows sideways by ${r.overflowPx}px`,
    r.consoleErrors.length > 0 && `${r.consoleErrors.length} console error(s)`
  ].filter(Boolean);
  console.log(`${r.name}: ${notes.length ? notes.join('; ') : 'ok'}`);
}
process.exit(results.some(r => r.error) ? 1 : 0);
