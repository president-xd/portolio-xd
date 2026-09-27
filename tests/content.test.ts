import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readCollection, readAbout } from '../lib/content-files.ts';

await test('new files update counts, drafts stay hidden, and removal updates cached listings', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-content-'));
  const blog = path.join(root, 'content', 'blog');
  fs.mkdirSync(blog, { recursive: true });
  const markdown = (title: string, draft = false) => `---\ntitle: "${title}"\ndescription: "A clear description"\ncategory: "Web security"\nevent: "Local test"\nsource: "https://example.com/source"\ndraft: ${draft}\n---\n\n## Analysis\n\nTest body.`;
  try {
    assert.equal(readCollection('blog', root).length, 0);
    fs.writeFileSync(path.join(blog, 'first.md'), markdown('First'));
    assert.equal(readCollection('blog', root).length, 1);
    fs.writeFileSync(path.join(blog, 'second.md'), markdown('Second'));
    assert.equal(readCollection('blog', root).length, 2);
    fs.writeFileSync(path.join(blog, 'draft.md'), markdown('Draft', true));
    assert.equal(readCollection('blog', root).length, 2);
    fs.unlinkSync(path.join(blog, 'first.md'));
    assert.equal(readCollection('blog', root).length, 1);
    fs.writeFileSync(path.join(blog, 'bad.md'), '---\ntitle: "Incomplete"\n---\n\nBody');
    assert.throws(() => readCollection('blog', root), /bad.md.*description/);
  } finally {
    assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith('portfolio-content-'));
    fs.rmSync(root, { recursive: true });
  }
});

await test('site content exposes CVE IDs, Markdown bodies, and the About summary', () => {
  const cves = readCollection('cves');
  assert.ok(cves.some(cve => cve.id === 'CVE-2026-77336'));
  assert.equal(new Set(cves.map(cve => cve.id)).size, cves.length);
  assert.ok(readAbout().summary.includes('Mohsin'));
  assert.ok(readCollection('blog').every(post => post.body.includes('##') && post.readTime.endsWith('min read')));
});
