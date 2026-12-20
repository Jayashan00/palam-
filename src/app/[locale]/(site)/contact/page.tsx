import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { Photo } from '@/components/photo';
import { ContactForm } from '@/components/site/contact-form';
import { PageHeader } from '@/components/site/page-header';
import { site } from '@/lib/config';
import { pageContext, type LocaleParams } from '@/lib/page';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await pageContext(params);
  return pageMeta({ locale, path: '/contact', title: d.meta.contact.title, description: d.meta.contact.desc });
}

export default async function ContactPage({ params }: LocaleParams) {
  const { d } = await pageContext(params);
  const rows = [
    { icon: Mail, label: d.common.email, value: site.email, href: `mailto:${site.email}` },
    { icon: Phone, label: d.common.phone, value: site.phone, href: `tel:${site.phone.replace(/\s/g, '')}` },
    { icon: MapPin, label: d.contact.office, value: `${site.address.street}, ${site.address.city}` },
    { icon: Clock, label: '', value: d.contact.hours },
  ];
  return (
    <>
      <PageHeader title={d.contact.title} sub={d.contact.sub} />
      <div className="container-page grid gap-8 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <ContactForm />
        <aside className="space-y-4">
          <Photo id={33511844} alt="" ratio={0.6} sizes="(min-width: 1024px) 384px, 100vw" className="h-52 rounded-3xl" />
          <address className="space-y-4 rounded-3xl border border-line bg-surface p-6 not-italic">
            {rows.map(({ icon: Icon, label, value, href }) => (
              <div key={value} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
                  <Icon className="size-[18px]" aria-hidden />
                </span>
                <div className="min-w-0 self-center">
                  {label && <p className="text-sm text-muted">{label}</p>}
                  {href ? (
                    <a href={href} className="font-semibold break-words hover:text-brand">
                      {value}
                    </a>
                  ) : (
                    <p className="font-semibold">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </address>
        </aside>
      </div>
    </>
  );
}
