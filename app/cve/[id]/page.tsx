import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getDisclosures } from '@/lib/content';
import { ArticleLayout } from '@/components/article-layout';
import { MarkdownContent } from '@/components/markdown-content';
import { Fact, FactGrid } from '@/components/mdx-components';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return getDisclosures().map(report => ({ id: report.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = getDisclosures().find(report => report.id === id.toUpperCase());
  return report
    ? { title: `${report.id}: ${report.product}`, description: report.description }
    : { title: 'Report not found' };
}

export default async function Disclosure({ params }: Props) {
  const { id } = await params;
  const report = getDisclosures().find(report => report.id === id.toUpperCase());
  if (!report) notFound();
  if (id !== report.id) permanentRedirect(`/cve/${report.id}`);

  return (
    <ArticleLayout
      type="cves"
      title={report.title}
      description={report.description}
      label={`${report.id} / ${report.severity.toUpperCase()}`}
      meta={`Published ${report.date} · Reporter`}
      source={report.source}
    >
      <FactGrid><Fact label="CVE">{report.id}</Fact><Fact label="Severity">{report.severity}{report.score ? ` / ${report.score}` : ''}</Fact><Fact label="Affected">{report.affected || 'See advisory'}</Fact><Fact label="Patched">{report.patched || 'See advisory'}</Fact></FactGrid>
      <MarkdownContent body={report.body} filePath={report.filePath} />
    </ArticleLayout>
  );
}
