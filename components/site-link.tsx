import type { ComponentPropsWithoutRef } from 'react';
import Link from 'next/link';

// Next.js keeps page transitions local. Avoid prefetching every long article
// just because its card appears in the directory.
export function SiteLink({children, ...props}:ComponentPropsWithoutRef<'a'>) {
  return <Link {...props} href={props.href || '/'} prefetch={false}>{children}</Link>;
}
