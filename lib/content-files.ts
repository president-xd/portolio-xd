import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export type Article = {
  slug: string; title: string; description: string; body: string; filePath: string;
  source: string; tags: string[]; order: number; readTime: string;
  category: string; event: string; color: 'violet' | 'blue' | 'mint'; symbol: string;
  id: string; product: string; severity: string; score: string | null;
  date: string; isoDate: string; patched: string; affected: string; legacySlugs: string[];
};

type Frontmatter = Record<string, unknown>;
const snapshots = new Map<string, { signature: string; entries: Article[] }>();

function required(data: Frontmatter, key: string, file: string): string {
  const value = data[key];
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${file}: "${key}" must be a non-empty quoted string.`);
  return value.trim();
}

function strings(value: unknown, field: string, file: string): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) throw new Error(`${file}: "${field}" must be a list of strings.`);
  return value;
}

function readArticle(filePath: string, kind: 'blog' | 'cves'): Article | null {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(raw);
  if (data.draft === true) return null;
  if (data.draft !== undefined && typeof data.draft !== 'boolean') throw new Error(`${filePath}: draft must be true or false, without quotes.`);
  if (!content.trim()) throw new Error(`${filePath}: article body is empty.`);
  const slug = path.basename(filePath, path.extname(filePath)).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`${filePath}: use a lowercase filename with hyphens.`);
  const title = required(data, 'title', filePath);
  const description = required(data, 'description', filePath);
  const source = required(data, 'source', filePath);
  if (!source.startsWith('https://')) throw new Error(`${filePath}: source must be an HTTPS URL.`);
  const color = data.color ?? 'violet';
  if (!['violet', 'blue', 'mint'].includes(color)) throw new Error(`${filePath}: color must be violet, blue, or mint.`);
  const order = data.order ?? 1000;
  if (typeof order !== 'number' || !Number.isFinite(order)) throw new Error(`${filePath}: order must be a number.`);
  const words = content.replace(/```[\s\S]*?```/g, '').trim().split(/\s+/).length;
  let id = '', product = '', severity = '', isoDate = '', date = '';
  if (kind === 'cves') {
    id = required(data, 'id', filePath);
    if (!/^CVE-\d{4}-\d{4,}$/.test(id)) throw new Error(`${filePath}: id must use CVE-YYYY-NNNN format.`);
    product = required(data, 'product', filePath);
    severity = required(data, 'severity', filePath);
    if (!['Critical', 'High', 'Moderate', 'Low'].includes(severity)) throw new Error(`${filePath}: unsupported severity.`);
    isoDate = required(data, 'date', filePath);
    const parsed = new Date(`${isoDate}T12:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== isoDate) throw new Error(`${filePath}: date must be a valid quoted YYYY-MM-DD date.`);
    date = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(parsed);
  }
  return {
    slug, title, description, body: content, filePath, source, order,
    tags: strings(data.tags, 'tags', filePath), readTime: `${Math.max(1, Math.ceil(words / 220))} min read`,
    category: kind === 'blog' ? required(data, 'category', filePath) : 'Security research',
    event: kind === 'blog' ? required(data, 'event', filePath) : '', color,
    symbol: typeof data.symbol === 'string' ? data.symbol : '{ }', id, product, severity,
    score: data.score === undefined || data.score === null ? null : String(data.score),
    isoDate, date, patched: typeof data.patched === 'string' ? data.patched : '',
    affected: typeof data.affected === 'string' ? data.affected : '',
    legacySlugs: strings(data.legacySlugs, 'legacySlugs', filePath),
  };
}

export function readCollection(kind: 'blog' | 'cves', root = process.cwd()): Article[] {
  const directory = path.join(root, 'content', kind);
  const names = fs.readdirSync(directory).filter(name => /\.md$/i.test(name)).sort();
  const signature = names.map(name => {
    const stat = fs.statSync(path.join(directory, name));
    return `${name}:${stat.mtimeMs}:${stat.size}`;
  }).join('|');
  const previous = snapshots.get(directory);
  if (previous?.signature === signature) return previous.entries;
  const entries = names.map(name => readArticle(path.join(directory, name), kind)).filter((entry): entry is Article => entry !== null);
  const identifiers = new Set<string>();
  for (const entry of entries) {
    const key = kind === 'cves' ? entry.id : entry.slug;
    if (identifiers.has(key)) throw new Error(`${entry.filePath}: duplicate ${key}.`);
    identifiers.add(key);
  }
  entries.sort((a, b) => a.order - b.order || b.isoDate.localeCompare(a.isoDate) || a.title.localeCompare(b.title));
  snapshots.set(directory, { signature, entries });
  return entries;
}

export function readAbout(root = process.cwd()) {
  const filePath = path.join(root, 'ABOUT.md');
  const { data, content } = matter(fs.readFileSync(filePath, 'utf8'));
  return {
    title: required(data, 'title', filePath),
    description: required(data, 'description', filePath),
    summary: required(data, 'summary', filePath),
    body: content, filePath,
  };
}
