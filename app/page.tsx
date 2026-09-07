import { ArrowUpRight, ArrowDown, GitBranch as Github, Crosshair } from 'lucide-react';
import { SiteLink as Link } from '@/components/site-link';
import { ContentCount } from '@/components/content-count';
import { projects, disclosures, posts } from '@/lib/content';
import Image from 'next/image';
import { DisclosureList, BlogCards } from '@/components/content-cards';
import { ProjectsGrid } from '@/components/projects-grid';

export default function Home() {
  return <main id="main">
    <section className="hero container">
      <div className="eyebrow hero-eyebrow"><span className="signal" /> MOHSIN MUKHTIAR LASHARI <span className="muted">/ PRESIDENT-XD</span></div>
      <div className="hero-grid">
        <div className="hero-copy"><h1>Offensive<br /><em>security.</em></h1><p>Penetration testing, red teaming, and security tool development. Research and published findings by Mohsin Mukhtiar Lashari.</p><div className="hero-actions"><a className="button primary" href="#projects">View projects <ArrowDown size={17}/></a><a className="text-link" href="https://github.com/president-xd" target="_blank" rel="noreferrer"><Github size={18}/> GitHub <ArrowUpRight size={15}/></a></div></div>
        <div className="hero-visual" aria-hidden="true"><div className="visual-label"><Crosshair size={17}/><span>PENETRATION TESTING</span></div><Image className="hero-art" src="/security-loop.png" alt="" width={1254} height={1254} priority unoptimized /><div className="visual-caption"><span>RESEARCH / DEVELOPMENT</span><span>01 / OFFENSIVE SECURITY</span></div></div>
      </div>
      <div className="hero-bottom"><span><i className="red-dot"/> Penetration testing &amp; red teaming</span><span>Python · C++ · Rust</span><span>Jamshoro, Pakistan <span className="muted">↗</span></span></div>
    </section>
    <section className="section container" id="projects"><div className="section-heading"><div><div className="eyebrow section-label">01 / OPEN SOURCE</div><h2>Projects<span>.</span> <ContentCount count={projects.length} label="projects" className="section-count" /></h2></div><a className="text-link" href="https://github.com/president-xd?tab=repositories" target="_blank" rel="noreferrer">All repositories <ArrowUpRight size={17}/></a></div><ProjectsGrid/></section>
    <section className="section container" id="cves"><div className="section-heading"><div><div className="eyebrow section-label">02 / SECURITY RESEARCH</div><h2>CVEs &amp; disclosures<span>.</span> <ContentCount count={disclosures.length} label="CVEs" className="section-count" /></h2></div><Link className="text-link" href="/cves">All disclosures <ArrowUpRight size={17}/></Link></div><DisclosureList/></section>
    <section className="section container" id="blog"><div className="section-heading"><div><div className="eyebrow section-label">03 / BLOG</div><h2>Technical write-ups<span>.</span> <ContentCount count={posts.length} label="blog posts" className="section-count" /></h2></div><Link className="text-link" href="/blog">All posts <ArrowUpRight size={17}/></Link></div><BlogCards/></section>
    <section className="section container about-section" id="about"><div><div className="eyebrow section-label">04 / PROFILE</div><h2>About<span>.</span></h2></div><div className="about-copy"><p>I’m Mohsin Mukhtiar Lashari, also known as president-xd. My focus is penetration testing and red teaming.</p><p>My work includes security tool development, reverse engineering, and vulnerability research. I use Python, C++, and Rust, and publish CTF solutions and technical reports.</p><a className="text-link" href="https://github.com/president-xd" target="_blank" rel="noreferrer">GitHub profile <ArrowUpRight size={17}/></a></div></section>
  </main>;
}
