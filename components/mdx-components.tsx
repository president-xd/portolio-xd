import type { ReactNode, ComponentPropsWithoutRef } from 'react';
import { Info, Lightbulb, ShieldCheck, TriangleAlert, ArrowUpRight } from 'lucide-react';

export function Callout({title,kind='note',children}:{title:string;kind?:'note'|'tip'|'warning'|'fix';children:ReactNode}){const Icon=kind==='fix'?ShieldCheck:kind==='warning'?TriangleAlert:kind==='tip'?Lightbulb:Info;return <aside className={`callout ${kind}`}><Icon size={20}/><div><strong>{title}</strong><div>{children}</div></div></aside>}
export function FactGrid({children}:{children:ReactNode}){return <div className="fact-grid">{children}</div>}
export function Fact({label,children}:{label:string;children:ReactNode}){return <div className="fact"><span>{label}</span><strong>{children}</strong></div>}
export const mdxComponents={Callout,FactGrid,Fact,a:({href,children,...props}:ComponentPropsWithoutRef<'a'>)=><a href={href} {...props} {...(href?.startsWith('https://')?{target:'_blank',rel:'noreferrer'}:{})}>{children}{href?.startsWith('https://')&&<ArrowUpRight size={13} className="inline-arrow"/>}</a>};
