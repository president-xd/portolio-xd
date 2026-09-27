import { renderMarkdown } from '@/lib/markdown';

export async function MarkdownContent({ body, filePath }: { body: string; filePath: string }) {
  const html = await renderMarkdown(body, filePath);
  // Raw HTML is discarded and links are sanitized before highlighting/math run.
  return <div className="markdown-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
