import type { Metadata } from 'next';
import { BlogCards } from '@/components/content-cards';
import { posts } from '@/lib/content';
export const metadata:Metadata={title:'Blog | Security notes & CTF write-ups',description:'CTF solutions and security notes from Mohsin Lashari. Read the code, follow the reasoning, and explore the source files.'};
export default function Blog(){return <main id="main" className="container index-page"><div className="eyebrow section-label">BLOG / CTF SOLUTIONS</div><h1>Technical<br/><span>write-ups.</span></h1><div className="index-intro"><p>CTF challenge analysis, solution code, and security findings. Each post includes the cause, method, result, and source files.</p><div className="count-block"><strong>{String(posts.length).padStart(2,'0')}</strong><span>Published posts</span></div></div><BlogCards/><a className="text-link archive-link" href="https://president-xd.vercel.app/blog" target="_blank" rel="noreferrer">Earlier posts ↗</a></main>}
