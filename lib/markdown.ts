import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';
import type { Root as MarkdownRoot, Blockquote, Text } from 'mdast';
import type { Root, Element } from 'hast';

function remarkCallouts() {
  return (tree: MarkdownRoot) => {
    visit(tree, 'blockquote', (node: Blockquote) => {
      const first = node.children[0];
      const text = first?.type === 'paragraph' ? first.children[0] : undefined;
      if (text?.type !== 'text') return;
      const match = /^\[!(NOTE|TIP|WARNING|FIX)\](?:[ \t]+([^\r\n]+))?(?:\r?\n|$)/.exec(text.value);
      if (!match) return;
      const kind = match[1].toLowerCase();
      const title = match[2] || ({ note: 'Note', tip: 'Tip', warning: 'Important', fix: 'Remediation' })[kind];
      text.value = text.value.slice(match[0].length);
      if (first.type === 'paragraph' && first.children.every(child => child.type === 'text' && !child.value)) node.children.shift();
      node.data = { hName: 'aside', hProperties: { className: ['callout', kind] } };
      node.children.unshift({ type: 'paragraph', children: [{ type: 'strong', children: [{ type: 'text', value: title || 'Note' } as Text] }] });
    });
  };
}

function rehypeReadingLayout() {
  return (tree: Root) => {
    // These anchors belong to the shared page layout, outside this Markdown tree.
    const ids = new Set<string>(['main', 'contact']);
    visit(tree, 'element', node => {
      if (typeof node.properties.id === 'string') ids.add(node.properties.id);
    });
    visit(tree, 'element', (node: Element) => {
      if (/^h[1-6]$/.test(node.tagName) && !node.properties.id) {
        const text = (item: Element['children'][number]): string => item.type === 'text' ? item.value : item.type === 'element' ? item.children.map(text).join('') : '';
        const slug = node.children.map(text).join('').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
        let id = slug;
        let count = 1;
        while (ids.has(id)) id = `${slug}-${++count}`;
        ids.add(id);
        node.properties.id = id;
      }
      if (node.tagName === 'a' && /^https?:\/\//.test(String(node.properties.href))) {
        node.properties.rel = ['noreferrer', 'noopener'];
        node.properties.target = '_blank';
      }
      if (node.tagName === 'img') {
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
      }
    });
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'table' || !parent || typeof index !== 'number') return;
      parent.children[index] = { type: 'element', tagName: 'div', properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: 'Scrollable table' }, children: [node] };
      return index + 1;
    });
  };
}

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkCallouts)
  .use(remarkRehype)
  .use(rehypeSanitize, {
    ...defaultSchema,
    // Remark already prefixes footnote IDs and links. Raw HTML is discarded.
    clobberPrefix: '',
    tagNames: [...(defaultSchema.tagNames || []), 'aside'],
    attributes: {
      ...defaultSchema.attributes,
      aside: [['className', 'callout', 'note', 'tip', 'warning', 'fix']],
      code: [...(defaultSchema.attributes?.code || []), ['className', /^language-./, 'math-inline', 'math-display']],
    },
  })
  .use(rehypeHighlight, { detect: false, ignoreMissing: true })
  .use(rehypeKatex, { strict: 'error', trust: false, output: 'htmlAndMathml' })
  .use(rehypeReadingLayout)
  .use(rehypeStringify);

export async function renderMarkdown(markdown: string, filePath = 'Markdown') {
  const file = await processor.process({ value: markdown, path: filePath });
  const errors = file.messages.filter(message => message.source === 'rehype-katex');
  if (errors.length) throw new Error(`${filePath}: ${errors.map(error => error.cause instanceof Error ? error.cause.message : error.reason).join('; ')}`);
  return String(file);
}
