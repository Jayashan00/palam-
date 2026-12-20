import { NextResponse, type NextRequest } from 'next/server';

const locales = ['en', 'si', 'ta'];

/**
 * Every page lives under a language prefix (/en, /si, /ta).
 * Requests without one are sent to the visitor's saved or browser language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;

  const saved = request.cookies.get('NEXT_LOCALE')?.value;
  const preferred = (request.headers.get('accept-language') ?? '')
    .split(',')
    .map((part) => part.split(';')[0].trim().slice(0, 2).toLowerCase());
  const locale = (saved && locales.includes(saved) ? saved : preferred.find((p) => locales.includes(p))) ?? 'en';

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // skip Next internals and anything that looks like a file (sitemap.xml, robots.txt, icons…)
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
