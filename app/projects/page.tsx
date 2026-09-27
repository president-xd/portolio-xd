import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { ProjectsGrid } from '@/components/projects-grid';
import { projects } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Open-source projects by Mohsin Lashari for penetration testing, reverse engineering, security automation, and cryptography.',
};

export default function Projects() {
  return (
    <main id="main" className="container index-page">
      <div className="eyebrow section-label">PROJECTS / OPEN SOURCE</div>
      <h1>Projects<span>.</span></h1>
      <div className="index-intro">
        <p>Tools for penetration testing, reverse engineering, security automation, and cryptography. Each project links to its source code.</p>
        <div className="count-block">
          <strong>{String(projects.length).padStart(2, '0')}</strong>
          <span>Projects</span>
        </div>
      </div>
      <ProjectsGrid />
      <a className="text-link archive-link" href="https://github.com/president-xd?tab=repositories" target="_blank" rel="noreferrer">
        All GitHub repositories <ArrowUpRight size={17} />
      </a>
    </main>
  );
}
