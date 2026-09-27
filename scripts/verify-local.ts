import assert from 'node:assert/strict';
import { readAbout, readCollection } from '../lib/content-files.ts';
import { projects } from '../lib/projects.ts';

type Page = { path: string; title?: string; description?: string };
type Result = { status: number; location: string | null; html: string };

function localOrigin() {
  assert.ok(process.argv.length <= 3, 'Usage: npm run verify:local -- [http://localhost:3000]');
  const url = new URL(process.argv[2] || 'http://127.0.0.1:3000');
  assert.ok(['http:', 'https:'].includes(url.protocol), 'Use an HTTP or HTTPS origin.');
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname), 'Only localhost, 127.0.0.1, or [::1] is allowed.');
  assert.ok(!url.username && !url.password && !url.search && !url.hash && url.pathname === '/', 'Supply an origin without credentials, a path, a query, or a fragment.');
  return url.origin;
}

function decodeHtml(value: string): string {
  const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, name: string) => {
    if (!name.startsWith('#')) return named[name.toLowerCase()] ?? entity;
    const hex = name[1].toLowerCase() === 'x';
    const point = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
    return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
  });
}

function attribute(tag: string, name: string): string | undefined {
  const match = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return match ? decodeHtml(match[1] ?? match[2] ?? match[3]) : undefined;
}

function visibleText(html: string) {
  return decodeHtml(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function normalize(value: string) { return value.replace(/\s+/g, ' ').trim(); }

function withClass(html: string, className: string) {
  return [...html.matchAll(/<[a-z][^>]*>/gi)].filter(([tag]) => attribute(tag, 'class')?.split(/\s+/).includes(className));
}

async function verify() {
  const origin = localOrigin();
  const about = readAbout();
  const posts = readCollection('blog');
  const cves = readCollection('cves');
  const pages: Page[] = [
    { path: '/' }, { path: '/about', title: about.title, description: about.description },
    { path: '/blog' }, { path: '/cves' }, { path: '/projects' },
    ...posts.map(post => ({ path: `/blog/${post.slug}`, title: post.title, description: post.description })),
    ...cves.map(cve => ({ path: `/cve/${cve.id}`, title: cve.title, description: cve.description })),
  ];
  const cache = new Map<string, Promise<Result>>();
  function request(path: string, fresh = false): Promise<Result> {
    const url = new URL(path, origin);
    assert.equal(url.origin, origin, `Refusing a request outside ${origin}: ${url.href}`);
    url.hash = '';
    const key = url.href;
    if (fresh) cache.delete(key);
    if (!cache.has(key)) cache.set(key, (async () => {
      const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
      const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
      return { status: response.status, location: response.headers.get('location'), html };
    })());
    return cache.get(key)!;
  }

  const internalLinks = new Set<string>();
  const expectedLabels = [`${projects.length} projects`, `${cves.length} CVEs`, `${posts.length} blog posts`];
  const mainByPath = new Map<string, string>();
  for (const page of pages) {
    const result = await request(page.path);
    assert.equal(result.status, 200, `${page.path}: expected HTTP 200, received ${result.status}`);
    const main = result.html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
    assert.ok(main, `${page.path}: missing main content`);
    mainByPath.set(page.path, main);
    const nav = [...result.html.matchAll(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi)]
      .find(([tag]) => attribute(tag, 'aria-label') === 'Main navigation')?.[0];
    assert.ok(nav, `${page.path}: missing main navigation`);
    const labels = [...nav.matchAll(/<[a-z][^>]*>/gi)].map(([tag]) => attribute(tag, 'aria-label'));
    for (const label of expectedLabels) assert.ok(labels.includes(label), `${page.path}: navigation is missing "${label}"`);
    if (page.title) {
      const heading = main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
      assert.ok(heading && visibleText(heading).includes(normalize(page.title)), `${page.path}: the expected title is missing from the main heading`);
    }
    if (page.description) assert.ok(visibleText(main).includes(normalize(page.description)), `${page.path}: the expected description is missing from the visible content`);
    for (const [tag] of result.html.matchAll(/<a\b[^>]*>/gi)) {
      const href = attribute(tag, 'href')?.trim();
      if (!href || href.startsWith('#')) continue;
      const target = new URL(href, `${origin}${page.path}`);
      if (target.origin !== origin || !['http:', 'https:'].includes(target.protocol)) continue;
      target.hash = '';
      internalLinks.add(`${target.pathname}${target.search}`);
    }
  }

  for (const [path, className, expected] of [
    ['/', 'blog-card', Math.min(3, posts.length)],
    ['/blog', 'blog-card', posts.length],
    ['/cves', 'disclosure-row', cves.length],
    ['/projects', 'repository-project', projects.length],
  ] as const) assert.equal(withClass(mainByPath.get(path)!, className).length, expected, `${path}: wrong number of ${className} cards`);

  for (const [path, expected] of [['/blog', posts.length], ['/cves', cves.length], ['/projects', projects.length]] as const) {
    const main = mainByPath.get(path)!;
    const counter = main.match(/<div\b[^>]*class="count-block"[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong>/i)?.[1];
    assert.ok(counter !== undefined, `${path}: missing directory count`);
    assert.equal(visibleText(counter), String(expected).padStart(2, '0'), `${path}: wrong directory count`);
  }

  const redirects = new Map<string, string>();
  for (const cve of cves) {
    for (const slug of cve.legacySlugs) redirects.set(`/cves/${slug}`, `/cve/${cve.id}`);
    redirects.set(`/cve/${cve.id.toLowerCase()}`, `/cve/${cve.id}`);
  }
  for (const [path, expected] of redirects) {
    const result = await request(path);
    assert.equal(result.status, 308, `${path}: expected HTTP 308, received ${result.status}`);
    assert.ok(result.location, `${path}: missing redirect Location`);
    assert.equal(new URL(result.location, origin).href, new URL(expected, origin).href, `${path}: wrong redirect destination`);
    assert.equal((await request(expected, true)).status, 200, `${path}: canonical destination is unavailable after the redirect`);
  }

  const unknownPaths = ['/_verify_missing_', '/about/_verify_missing_', '/projects/_verify_missing_', '/blog/_verify_missing_', '/cves/_verify_missing_', '/cve/_verify_missing_'];
  for (const path of unknownPaths) assert.equal((await request(path)).status, 404, `${path}: expected HTTP 404`);
  for (const path of internalLinks) assert.equal((await request(path)).status, 200, `${path}: an internal link does not return HTTP 200`);

  console.log(`Local HTTP checks passed: ${pages.length} public pages, ${redirects.size} redirects, ${unknownPaths.length} missing routes, and ${internalLinks.size} internal destinations.`);
  console.log(`Content counts: ${posts.length} blog posts, ${cves.length} CVEs, ${projects.length} projects. About and article titles/descriptions match their Markdown files.`);
}

verify().catch(error => {
  console.error(`Local HTTP verification failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
