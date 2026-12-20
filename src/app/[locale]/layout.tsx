import '@fontsource-variable/anek-latin/wdth.css';
import '@fontsource-variable/anek-tamil/wdth.css';
import '@fontsource-variable/noto-sans-sinhala/wdth.css';
import '../globals.css';

import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ThemeScript } from '@/components/theme-script';
import { Providers } from '@/components/providers';
import { isLocale, locales } from '@/i18n/config';
import { getDict } from '@/i18n/dictionaries';
import { site, siteUrl } from '@/lib/config';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDict(isLocale(locale) ? locale : 'en');
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${site.name} | ${d.meta.home.title}`, template: `%s | ${site.name}` },
    description: d.meta.home.desc,
    applicationName: site.name,
    icons: { icon: '/icon.svg' },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1f1470' },
    { media: '(prefers-color-scheme: dark)', color: '#120c45' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);

  return (
    <html lang={locale} data-theme="light" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <Providers locale={locale} dict={dict}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
