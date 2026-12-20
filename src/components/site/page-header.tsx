import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** The indigo band that opens every public page. */
export function PageHeader({
  title,
  sub,
  children,
  className,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className="hero-bg text-on-deep">
      <div className={cn('container-page py-10 md:py-14', className)}>
        <h1 className="display text-4xl md:text-5xl">{title}</h1>
        {sub && <p className="mt-3.5 max-w-2xl text-lg text-on-deep-muted">{sub}</p>}
        {children}
      </div>
    </section>
  );
}
