import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import MCPReport from '@/content/cves/mcp-shell-server.mdx';
import AperiReport from '@/content/cves/aperisolve.mdx';
import { disclosures } from '@/lib/content';
import { ArticleLayout } from '@/components/article-layout';
import { mdxComponents } from '@/components/mdx-components';
const components={ 'mcp-shell-server':MCPReport, aperisolve:AperiReport };
export function generateStaticParams(){return disclosures.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=disclosures.find(p=>p.slug===slug);return p?{title:`${p.id}: ${p.product}`,description:p.description}: {title:'Report not found'}}
export default async function Disclosure({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=disclosures.find(p=>p.slug===slug);if(!p)notFound();const Content=components[p.slug];return <ArticleLayout type="cves" title={p.title} description={p.description} label={`${p.id} / ${p.severity.toUpperCase()}`} meta={`Published ${p.date} · Reporter`} source={p.source}><Content components={mdxComponents}/></ArticleLayout>}
