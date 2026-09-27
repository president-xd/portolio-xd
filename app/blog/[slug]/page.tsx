import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPosts } from '@/lib/content';
import { ArticleLayout } from '@/components/article-layout';
import { MarkdownContent } from '@/components/markdown-content';

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return getPosts().map(post => ({ slug: post.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPosts().find(post => post.slug === slug);
  return post ? { title: post.title, description: post.description, openGraph: { type: 'article', title: post.title, description: post.description } } : { title: 'Post not found' };
}
export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = getPosts().find(post => post.slug === slug);
  if (!post) notFound();
  return <ArticleLayout type="blog" title={post.title} description={post.description} label={`${post.category.toUpperCase()} / ${post.event.toUpperCase()}`} meta={`${post.readTime} · CTF write-up`} source={post.source}>
    <MarkdownContent body={post.body} filePath={post.filePath} />
  </ArticleLayout>;
}
