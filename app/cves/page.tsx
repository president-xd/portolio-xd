import type { Metadata } from 'next';
import { DisclosureList } from '@/components/content-cards';
import { getDisclosures } from '@/lib/content';
export const metadata:Metadata={title:'CVEs & disclosures',description:'Published vulnerability reports credited to Mohsin Lashari, including CVE-2026-77336 and a command allowlist bypass in mcp-shell-server.'};
export default function CVEs(){const disclosures=getDisclosures();return <main id="main" className="container index-page"><div className="eyebrow section-label">RESEARCH / DISCLOSURES</div><h1>CVEs &amp;<br/><span>disclosures.</span></h1><div className="index-intro"><p>Published vulnerability reports with affected versions, technical details, impact, and remediation.</p><div className="count-block"><strong>{String(disclosures.length).padStart(2,'0')}</strong><span>Published CVEs</span></div></div><DisclosureList/><p className="index-note">Published advisories credit president-xd as the reporter.</p></main>}
