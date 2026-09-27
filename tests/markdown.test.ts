import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../lib/markdown.ts';

await test('renders literal attack syntax, unicode, tables, math, and colored callouts', async () => {
  const html = await renderMarkdown(`## Symbols & syntax

Literal symbols: ⊕ ∥ → ≡ ≤ ≥. Inline \`<User><A:->true</A:-></User>\` and \`{is_admin: true}\`.

\`\`\`python
if x < 10 and y > 2:
    print("<script> & {braces} $cash")
\`\`\`

| Property | Value |
| --- | --- |
| XOR | C ⊕ P |

$C \\oplus P = K$

$$
n = p \\cdot q
$$

> [!FIX] Safer authentication
> Keep **permissions** on the server.
`);
  assert.match(html, /language-python/);
  assert.match(html, /hljs-keyword/);
  assert.match(html, /(?:&lt;|&#x3C;)User(?:&gt;|>)(?:&lt;|&#x3C;)A:-(?:&gt;|>)true/);
  assert.match(html, /⊕ ∥ → ≡ ≤ ≥/);
  assert.match(html, /class="table-scroll"/);
  assert.match(html, /class="katex"/);
  assert.match(html, /<math/);
  assert.match(html, /class="callout fix"/);
  assert.match(html, /Safer authentication/);
  assert.doesNotMatch(html, /katex-error/);
});

await test('Markdown does not execute HTML, JavaScript links, or JSX', async () => {
  const html = await renderMarkdown('<script>alert(1)</script>\n\n[unsafe](javascript:alert%281%29)\n\n<iframe src="https://example.com"></iframe>\n\n```html\n<script>example</script>\n```');
  assert.doesNotMatch(html, /<script|<iframe|href="javascript:/);
  assert.match(html, /&lt;|&#x3C;/);
});

await test('malformed formulas fail validation with the filename', async () => {
  await assert.rejects(renderMarkdown('$$\n\\notARealCommand{x}\n$$', 'bad-formula.md'), /bad-formula.md/);
});

await test('callouts render with default titles and Windows or Unix line endings', async () => {
  for (const newline of ['\n', '\r\n']) {
    const markdown = ['> [!NOTE]', '> Keep **these symbols**: `<tag>`, ⊕.', '', '> [!FIX]', '> Use a unique nonce.', '', '> [!TIP] Custom title', '> Preserve this body.'].join(newline);
    const html = await renderMarkdown(markdown);
    assert.match(html, /class="callout note"/);
    assert.match(html, /<strong>Note<\/strong>/);
    assert.match(html, /class="callout fix"/);
    assert.match(html, /<strong>Remediation<\/strong>/);
    assert.match(html, /class="callout tip"/);
    assert.match(html, /<strong>Custom title<\/strong>/);
    assert.match(html, /Preserve this body/);
    assert.match(html, /<strong>these symbols<\/strong>/);
    assert.doesNotMatch(html, /\[!(NOTE|FIX|TIP)\]/);
  }
});

await test('heading anchors and footnotes target unique, accessible IDs', async () => {
  const html = await renderMarkdown('[Overview](#overview)\n\n## Overview\n\n## Main\n\n## Contact\n\n## x\n\n## x-2\n\n## x\n\nText[^1].\n\n[^1]: A source note.');
  assert.match(html, /href="#overview"/);
  assert.match(html, /id="overview"/);
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]), `Missing anchor: ${match[1]}`);
  assert.ok(ids.includes('footnote-label'));
  assert.ok(ids.includes('main-2'));
  assert.ok(ids.includes('contact-2'));
});
