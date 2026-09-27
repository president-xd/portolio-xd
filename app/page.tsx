import { ArrowUpRight, GitBranch as Github, Crosshair } from 'lucide-react';
import { SiteLink as Link } from '@/components/site-link';
import { ContentCount } from '@/components/content-count';
import { projects, getDisclosures, getPosts, getAbout } from '@/lib/content';
import Image from 'next/image';
import { DisclosureList, BlogCards } from '@/components/content-cards';
import { ProjectsGrid } from '@/components/projects-grid';

export default function Home() {
  const disclosures = getDisclosures();
  const posts = getPosts();
  const about = getAbout();
  return <main id="main">
    <section className="hero container">
      <div className="eyebrow hero-eyebrow"><span className="signal" /> MOHSIN MUKHTIAR LASHARI <span className="muted">/ PRESIDENT-XD</span></div>
      <div className="hero-grid">
        <div className="hero-copy"><h1>Offensive<br /><em>security.</em></h1><p>Offensive Security research and published findings by president-xd.</p><div className="hero-actions"><Link className="button primary" href="/projects">View projects <ArrowUpRight size={17}/></Link><a className="text-link" href="https://github.com/president-xd" target="_blank" rel="noreferrer"><Github size={18}/> GitHub <ArrowUpRight size={15}/></a></div></div>
        <div className="hero-visual" aria-hidden="true"><div className="visual-label"><Crosshair size={17}/><span>PENETRATION TESTING</span></div><Image className="hero-art" src="/security-loop.png" alt="" width={1254} height={1254} preload sizes="(max-width: 700px) 90vw, (max-width: 1000px) 45vw, 540px" /><div className="visual-caption"><span>RESEARCH / DEVELOPMENT</span><span>01 / OFFENSIVE SECURITY</span></div></div>
      </div>
      <div className="hero-bottom"><span><i className="red-dot"/> Penetration Testing &amp; Red Teaming</span><span>Jamshoro, Pakistan <span className="muted">↗</span></span></div>
    </section>
    <section className="section container" id="projects"><div className="section-heading"><div><div className="eyebrow section-label">01 / OPEN SOURCE</div><h2>Projects<span>.</span> <ContentCount count={projects.length} label="projects" className="section-count" /></h2></div><Link className="text-link" href="/projects">All projects <ArrowUpRight size={17}/></Link></div><ProjectsGrid/></section>
    <section className="section container" id="cves"><div className="section-heading"><div><div className="eyebrow section-label">02 / SECURITY RESEARCH</div><h2>CVEs &amp; disclosures<span>.</span> <ContentCount count={disclosures.length} label="CVEs" className="section-count" /></h2></div><Link className="text-link" href="/cves">All disclosures <ArrowUpRight size={17}/></Link></div><DisclosureList/></section>
    <section className="section container" id="blog"><div className="section-heading"><div><div className="eyebrow section-label">03 / BLOG</div><h2>Technical write-ups<span>.</span> <ContentCount count={posts.length} label="blog posts" className="section-count" /></h2></div><Link className="text-link" href="/blog">All posts <ArrowUpRight size={17}/></Link></div><BlogCards limit={3}/></section>
    <section className="section container about-section" id="about"><div><div className="eyebrow section-label">04 / PROFILE</div><h2>About<span>.</span></h2></div><div className="about-copy"><p>{about.summary}</p><Link className="text-link" href="/about">More about me <ArrowUpRight size={17}/></Link></div></section>
  </main>;
}
