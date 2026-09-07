import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { SiteLink as Link } from '@/components/site-link';
import { ContentCount } from '@/components/content-count';
import { projects, disclosures, posts } from '@/lib/content';
import { ArrowUpRight, GitBranch as Github, ContactRound as Linkedin } from 'lucide-react';
import './globals.css';
const sans = Geist({variable:'--font-geist-sans',subsets:['latin']});
const mono = Geist_Mono({variable:'--font-geist-mono',subsets:['latin']});
export const metadata: Metadata = {
  metadataBase: new URL('https://mohsin-lashari.shoaibtoolstore.chatgpt.site'),
  icons: { icon: '/favicon.svg' },
  title: { default: 'Mohsin Lashari | Penetration Testing & Red Teaming', template: '%s | Mohsin Lashari' },
  description: 'Penetration tester and red teamer. Explore the security research, vulnerability disclosures, open-source tools, and CTF write-ups of Mohsin Mukhtiar Lashari.',
  openGraph: {title:'Mohsin Lashari | Penetration Testing & Red Teaming',description:'Security research, open-source tools, and notes on penetration testing and red teaming.',type:'website'},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en" className="dark"><body className={`${sans.variable} ${mono.variable}`}><a href="#main" className="skip-link">Skip to content</a><header className="header container"><Link href="/" className="brand" aria-label="Mohsin Lashari home">president<span>-</span>xd<span className="brand-square"/></Link><nav aria-label="Main navigation"><Link href="/#projects">Projects <ContentCount count={projects.length} label="projects" /></Link><Link href="/cves">CVEs <ContentCount count={disclosures.length} label="CVEs" /></Link><Link href="/blog">Blog <ContentCount count={posts.length} label="blog posts" /></Link><Link href="/#about">About</Link></nav><a className="contact-nav" href="mailto:lasharimohsin19@gmail.com">Let’s talk <ArrowUpRight size={16}/></a></header>{children}<footer className="container footer" id="contact"><div className="footer-top"><div><div className="eyebrow section-label">HAVE SOMETHING IN MIND?</div><h2>Let’s talk <span>security.</span></h2></div><a className="circle-link" href="mailto:lasharimohsin19@gmail.com" aria-label="Email Mohsin"><ArrowUpRight size={32}/></a></div><a className="email-link" href="mailto:lasharimohsin19@gmail.com">lasharimohsin19@gmail.com</a><div className="footer-bottom"><span>© {new Date().getFullYear()} Mohsin Mukhtiar Lashari</span><span className="footer-links"><a href="https://github.com/president-xd" target="_blank" rel="noreferrer"><Github size={16}/> GitHub <ArrowUpRight size={13}/></a><a href="https://www.linkedin.com/in/mohsin-lashari/" target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn <ArrowUpRight size={13}/></a><Link href="/#main">Back to top ↑</Link></span></div></footer></body></html>;
}
