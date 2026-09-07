import type { ComponentPropsWithoutRef } from 'react';

// Use normal document navigation. The installed Vinext client router throws
// during Link prefetch and click handling in the production build.
export function SiteLink({children, ...props}:ComponentPropsWithoutRef<'a'>) {
  return <a {...props}>{children}</a>;
}
