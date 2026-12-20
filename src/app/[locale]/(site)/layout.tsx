import type { ReactNode } from 'react';
import { AnnouncementBar, Footer, Navbar } from '@/components/site/chrome';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
