import { readCollection, readAbout } from '../lib/content-files.ts';
import { renderMarkdown } from '../lib/markdown.ts';

const about = readAbout();
const posts = readCollection('blog');
const cves = readCollection('cves');
for (const entry of [about, ...posts, ...cves]) {
  await renderMarkdown(entry.body, entry.filePath);
}
console.log(`Content valid: ABOUT.md, ${posts.length} blog posts, ${cves.length} CVEs. Markdown and formulas compiled successfully.`);
