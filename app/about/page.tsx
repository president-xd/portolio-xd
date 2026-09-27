import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getAbout } from '@/lib/content';
import { MarkdownContent } from '@/components/markdown-content';
import { SiteLink } from '@/components/site-link';

export function generateMetadata(): Metadata {
  const about = getAbout();
  return { title: about.title, description: about.description };
}

export default function AboutPage() {
  const about = getAbout();
  return <main id="main" className="container article-page about-page">
    <SiteLink href="/" className="back-link"><ArrowLeft size={16} /> Back to home</SiteLink>
    <div className="article-header">
      <div className="eyebrow article-label">PROFILE / PRESIDENT-XD</div>
      <h1>{about.title}<span className="about-dot">.</span></h1>
      <p>{about.description}</p>
    </div>
    <div className="article-body">
      <article className="prose"><MarkdownContent body={about.body} filePath={about.filePath} /></article>
      <aside className="article-aside"><span className="eyebrow">MOHSIN MUKHTIAR LASHARI</span><p>Penetration testing, red teaming, and security development.</p><SiteLink href="/projects" className="text-link">Projects <ArrowUpRight size={15} /></SiteLink><div className="aside-rule" /><SiteLink href="/cves" className="text-link">CVEs & disclosures <ArrowUpRight size={15} /></SiteLink><div className="aside-rule" /><SiteLink href="/blog" className="text-link">Technical write-ups <ArrowUpRight size={15} /></SiteLink></aside>
    </div>
  </main>;
}
