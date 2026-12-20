import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DashboardShell } from '@/components/dashboard/shell';
import { pageContext, type LocaleParams } from '@/lib/page';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { d } = await pageContext(params);
  return { title: d.roles.employer, robots: { index: false, follow: false } };
}

export default function EmployerLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="employer">{children}</DashboardShell>;
}
