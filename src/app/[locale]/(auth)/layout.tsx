import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '@/components/brand';
import { Link } from '@/components/i18n';
import { LocaleSwitcher, ThemeToggle } from '@/components/site/chrome';
import { ArchPerson, people } from '@/components/site/people';
import { pageContext } from '@/lib/page';

export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { d } = await pageContext(params);
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="flex flex-col bg-surface">
        <header className="flex items-center justify-between gap-4 px-5 py-5 md:px-10">
          <Link href="/" aria-label="Paalam">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <LocaleSwitcher tone="light" />
            <ThemeToggle className="text-muted hover:bg-brand-soft" />
          </div>
        </header>
        <main id="main" className="flex flex-1 items-center justify-center px-5 py-8 md:px-10">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>

      <aside className="hero-bg relative hidden overflow-hidden text-on-deep lg:flex lg:flex-col lg:justify-between">
        <div className="px-12 pt-16">
          <h2 className="display max-w-md text-4xl">{d.auth.sideTitle}</h2>
          <ul className="mt-8 space-y-3 text-lg">
            {d.auth.sidePoints.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
                  <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden className="flex items-end justify-center gap-4 px-12">
          <ArchPerson look={people.sales} from="#bcd7ff" to="#5c97ff" className="w-40 xl:w-48" />
          <ArchPerson look={people.it} from="#ffd98a" to="#ff9a2e" className="mb-10 w-44 xl:w-56" />
          <ArchPerson look={people.hospitality} from="#d3c9ff" to="#8f7bff" className="w-40 xl:w-48" />
        </div>
      </aside>
    </div>
  );
}
