import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import GoBrr from '@/content/blog/go-brr.mdx';
import LastDance from '@/content/blog/the-last-dance.mdx';
import ProteinCookies from '@/content/blog/protein-cookies.mdx';
import { posts } from '@/lib/content';
import { ArticleLayout } from '@/components/article-layout';
import { mdxComponents } from '@/components/mdx-components';
const components={'go-brr':GoBrr,'the-last-dance':LastDance,'protein-cookies':ProteinCookies};
export function generateStaticParams(){return posts.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=posts.find(p=>p.slug===slug);return p?{title:p.title,description:p.description,openGraph:{type:'article',title:p.title,description:p.description}}:{title:'Post not found'}}
export default async function BlogPost({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=posts.find(p=>p.slug===slug);if(!p)notFound();const Content=components[p.slug];return <ArticleLayout type="blog" title={p.title} description={p.description} label={`${p.category.toUpperCase()} / ${p.event.toUpperCase()}`} meta={`${p.readTime} · CTF write-up`} source={p.source}><Content components={mdxComponents}/></ArticleLayout>}
