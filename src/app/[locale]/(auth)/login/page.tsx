import type { Metadata } from 'next';
import { LoginView } from '@/components/site/auth-views';
import { pageContext, type LocaleParams } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/login', title: d.meta.login.title, description: d.meta.login.desc });
}

export default function LoginPage() {
  return <LoginView />;
}
