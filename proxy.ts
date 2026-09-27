import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const match = /^\/cve\/(cve-\d{4}-\d{4,})$/i.exec(request.nextUrl.pathname);
  if (match) {
    const canonicalPath = `/cve/${match[1].toUpperCase()}`;
    if (request.nextUrl.pathname !== canonicalPath) {
      const destination = request.nextUrl.clone();
      destination.pathname = canonicalPath;
      // Normalize before the static page cache, including on Windows.
      return NextResponse.redirect(destination, 308);
    }
  }
  return NextResponse.next();
}

export const config = { matcher: '/cve/:id' };
