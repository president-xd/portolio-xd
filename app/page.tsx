import { ArrowUpRight, ArrowDown, GitBranch as Github, Crosshair } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { DisclosureList, BlogCards } from '@/components/content-cards';

export default function Home() {
  return <main id="main">
    <section className="hero container">
      <div className="eyebrow hero-eyebrow"><span className="signal" /> MOHSIN MUKHTIAR LASHARI <span className="muted">/ PRESIDENT-XD</span></div>
      <div className="hero-grid">
        <div className="hero-copy"><h1>I think like<br />an <em>attacker.</em></h1><p>I’m Mohsin, a penetration tester and red teamer. I test where systems break, build security tools, and share what I learn.</p><div className="hero-actions"><a className="button primary" href="#work">Explore my work <ArrowDown size={17}/></a><a className="text-link" href="https://github.com/president-xd" target="_blank" rel="noreferrer"><Github size={18}/> GitHub <ArrowUpRight size={15}/></a></div></div>
        <div className="hero-visual" aria-hidden="true"><div className="visual-label"><Crosshair size={17}/><span>LOOK CLOSER.</span></div><Image className="hero-art" src="/security-loop.png" alt="" width={1254} height={1254} priority unoptimized /><div className="visual-caption"><span>QUESTION THE ASSUMPTIONS.</span><span>01 / OFFENSIVE SECURITY</span></div></div>
      </div>
      <div className="hero-bottom"><span><i className="red-dot"/> Penetration testing &amp; red teaming</span><span>Python · C++ · Rust</span><span>Jamshoro, Pakistan <span className="muted">↗</span></span></div>
    </section>
    <section className="section container" id="work"><div className="section-heading"><div><div className="eyebrow section-label">01 / SELECTED WORK</div><h2>Built to dig deeper<span>.</span></h2></div><a className="text-link" href="https://github.com/president-xd?tab=repositories" target="_blank" rel="noreferrer">All repositories <ArrowUpRight size={17}/></a></div><div className="project-grid">
      <a className="project featured" href="https://github.com/president-xd/revula" target="_blank" rel="noreferrer"><div className="project-top"><span className="tag">REVERSE ENGINEERING</span><ArrowUpRight/></div><div className="project-type">revula<span>_</span></div><h3>A closer look at the binary.</h3><p>A reverse engineering MCP server that brings binary analysis tools into AI workflows.</p><div className="project-footer"><span>Python</span><span>MCP / Open source</span></div></a>
      <div className="project-stack"><a className="project" href="https://github.com/president-xd/venom" target="_blank" rel="noreferrer"><div className="project-top"><span className="eyebrow">01 / SECURITY AUTOMATION</span><ArrowUpRight/></div><h3>Venom</h3><p>A context-aware agent for testing business logic.</p><div className="project-footer"><span>Python</span><span>View repository ↗</span></div></a><a className="project" href="https://github.com/president-xd/Cryptix" target="_blank" rel="noreferrer"><div className="project-top"><span className="eyebrow">02 / CRYPTOGRAPHY</span><ArrowUpRight/></div><h3>Cryptix</h3><p>A Python library for working through classical ciphers.</p><div className="project-footer"><span>Python</span><span>View repository ↗</span></div></a></div>
    </div></section>
    <section className="section container" id="cves"><div className="section-heading"><div><div className="eyebrow section-label">02 / SECURITY RESEARCH</div><h2>CVEs &amp; disclosures<span>.</span></h2></div><Link className="text-link" href="/cves">All disclosures <ArrowUpRight size={17}/></Link></div><DisclosureList/></section>
    <section className="section container" id="blog"><div className="section-heading"><div><div className="eyebrow section-label">03 / FROM THE NOTEBOOK</div><h2>Things I’ve figured out<span>.</span></h2></div><Link className="text-link" href="/blog">Read the blog <ArrowUpRight size={17}/></Link></div><BlogCards/></section>
    <section className="section container about-section" id="about"><div><div className="eyebrow section-label">04 / A LITTLE ABOUT ME</div><h2>Curiosity is<br />the starting point<span>.</span></h2></div><div className="about-copy"><p>My passion is penetration testing and red teaming. I like understanding how a system works, questioning its assumptions, and finding the paths that were missed.</p><p>I write tools in Python, C++, and Rust. I also spend time on reverse engineering, cryptography challenges, and writing down what I learn.</p><a className="text-link" href="https://github.com/president-xd" target="_blank" rel="noreferrer">More on GitHub <ArrowUpRight size={17}/></a></div></section>
  </main>;
}
