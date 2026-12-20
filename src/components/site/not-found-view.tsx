'use client';

import { Link, useI18n } from '../i18n';
import { buttonClass } from '../ui';
import { Footer, Navbar } from './chrome';

export function NotFoundView() {
  const { d } = useI18n();
  return (
    <>
      <Navbar />
      <main id="main" className="hero-bg text-on-deep">
        <div className="container-page flex min-h-[70dvh] flex-col items-start justify-center py-20">
          <p className="wordmark tnum text-[clamp(5rem,18vw,11rem)] text-accent">404</p>
          <h1 className="display mt-2 max-w-2xl text-3xl md:text-5xl">{d.errors.notFound}</h1>
          <p className="mt-4 max-w-lg text-lg text-on-deep-muted">{d.errors.notFoundBody}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className={buttonClass({ size: 'lg' })}>
              {d.errors.home}
            </Link>
            <Link href="/jobs" className={buttonClass({ variant: 'onDeep', size: 'lg' })}>
              {d.nav.jobs}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
