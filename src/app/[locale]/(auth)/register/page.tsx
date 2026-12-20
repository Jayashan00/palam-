import type { Metadata } from 'next';
import { RegisterView } from '@/components/site/auth-views';
import { pageContext, type LocaleParams } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/register', title: d.meta.register.title, description: d.meta.register.desc });
}

export default function RegisterPage() {
  return <RegisterView />;
}
