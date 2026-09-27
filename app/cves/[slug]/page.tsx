import { notFound, permanentRedirect } from 'next/navigation';
import { getDisclosures } from '@/lib/content';

// Preserve old bookmarks while directing readers to the CVE ID URL.
export default async function LegacyDisclosure({ params }: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const report = getDisclosures().find(report => report.legacySlugs.includes(slug) || report.slug === slug);
  if (!report) notFound();
  permanentRedirect(`/cve/${report.id}`);
}
