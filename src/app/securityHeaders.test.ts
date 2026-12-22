import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf8');

// The headers Netlify sends with every page, as written in public/_headers
const headers = () => {
  const lines = read('public/_headers')
    .split('\n')
    .filter(line => line.startsWith('  '));
  return Object.fromEntries(
    lines.map(line => {
      const [name, ...value] = line.trim().split(': ');
      return [name, value.join(': ')];
    })
  );
};

// A directive's sources, from the report-only policy
const sources = (directive: string) => {
  const found = headers()
    ['Content-Security-Policy-Report-Only'].split('; ')
    .find(part => part.split(' ')[0] === directive);
  return found?.split(' ').slice(1);
};

describe('security headers', () => {
  it('allow the inline theme script in index.html, by its hash. Update the hash in public/_headers when the script changes', () => {
    const scripts = [...read('index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)];
    // Only the one inline script. Another would need its own hash
    expect(scripts).toHaveLength(1);

    // Line endings as they are when Netlify builds from git, whatever this checkout has
    const script = scripts[0][1].replace(/\r\n/g, '\n');
    const hash = `'sha256-${createHash('sha256').update(script).digest('base64')}'`;

    expect(sources('script-src')).toContain(hash);
  });

  it('keep scripts from anywhere else out of the policy', () => {
    expect(sources('default-src')).toEqual(["'self'"]);
    expect(sources('script-src')).toEqual(["'self'", expect.stringMatching(/^'sha256-/)]);
    expect(sources('object-src')).toEqual(["'none'"]);
    expect(sources('base-uri')).toEqual(["'self'"]);
  });

  it('send the plain protective headers', () => {
    expect(headers()).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': "frame-ancestors 'none'"
    });
    expect(headers()['Referrer-Policy']).toBeDefined();
    expect(headers()['Permissions-Policy']).toBeDefined();
  });
});

describe('asset caching', () => {
  it('keeps the hashed files for good, and never the page itself', () => {
    const blocks = read('public/_headers').split(/\r?\n(?=\/)/);
    const cached = blocks.filter(block => block.includes('Cache-Control'));
    expect(cached).toHaveLength(1);
    expect(cached[0]).toMatch(
      /^\/assets\/\*\r?\n {2}Cache-Control: public, max-age=31536000, immutable/
    );
  });

  // A 404 at the asset's own address would be kept as long as the asset, so it's sent elsewhere first
  it('answers a missing asset with a 404 that is not kept, before the fallback to index.html', () => {
    const rules = read('public/_redirects').trim().split(/\r?\n/);
    expect(rules.slice(-3)).toEqual([
      '/assets/* /missing-file 302',
      '/missing-file /404.html 404',
      '/* /index.html 200'
    ]);
  });
});
