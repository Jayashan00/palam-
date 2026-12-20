'use client';

import { Check, HandCoins } from 'lucide-react';
import { useState } from 'react';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { money } from '@/lib/format';
import { planPoints, YEARLY_DISCOUNT } from '@/lib/plans';
import { useMe, useStore } from '@/lib/store';
import { Link, useI18n } from '../i18n';
import { buttonClass, Segmented } from '../ui';

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-1 md:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
            {item.q}
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft text-lg leading-none text-brand-strong transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="max-w-[70ch] pb-5 text-[17px] leading-relaxed text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function PricingView() {
  const { d, locale } = useI18n();
  const me = useMe();
  const plans = useStore((s) => s.plans);
  const [cycle, setCycle] = useState<'month' | 'year'>('month');
  const yearly = cycle === 'year';
  const visible = plans.filter((p) => p.active);
  const isEmployer = me?.role === 'employer';

  return (
    <>
      <section className="hero-bg text-on-deep">
        <div className="container-page pt-10 pb-28 md:pt-14 md:pb-36">
          <h1 className="display max-w-3xl text-4xl md:text-5xl">{d.pricing.title}</h1>
          <p className="mt-3.5 max-w-2xl text-lg text-on-deep-muted">{d.pricing.sub}</p>
        </div>
      </section>

      <div className="container-page -mt-20 pb-16 md:-mt-24">
        <div className="flex flex-col gap-4 rounded-3xl bg-accent p-6 text-accent-ink shadow-lift md:flex-row md:items-center md:p-7">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-ink/10">
            <HandCoins className="size-6" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 className="text-xl">{d.pricing.seekerTitle}</h2>
            <p className="mt-1 text-[15px] opacity-80">{d.pricing.seekerBody}</p>
          </div>
          <Link href="/register" className={buttonClass({ variant: 'outline' }, 'border-accent-ink/30 bg-transparent text-accent-ink hover:border-accent-ink hover:text-accent-ink')}>
            {d.home.seekerCta}
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label={d.employer.billing.yearly}
            value={cycle}
            onChange={setCycle}
            options={[
              { value: 'month', label: d.pricing.monthly },
              {
                value: 'year',
                label: (
                  <>
                    {d.pricing.annual}
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-accent-ink">{d.pricing.annualSave}</span>
                  </>
                ),
              },
            ]}
          />
          <p className="text-sm text-muted">{d.pricing.taxNote}</p>
        </div>

        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {visible.map((plan) => {
            const monthly = plan.billing === 'month';
            const price = monthly && yearly ? Math.round(plan.price * YEARLY_DISCOUNT) : plan.price;
            const target = isEmployer ? `/employer/billing?plan=${plan.id}${monthly && yearly ? '&annual=1' : ''}` : '/register?role=employer';
            return (
              <li
                key={plan.id}
                className={cn(
                  'relative flex flex-col rounded-3xl border p-6',
                  plan.popular ? 'border-deep bg-deep text-on-deep shadow-lift' : 'border-line bg-surface',
                )}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">
                    {d.pricing.popular}
                  </span>
                )}
                <h3 className="text-xl">{tx(plan.name, locale)}</h3>
                <p className={cn('mt-1 min-h-12 text-[15px]', plan.popular ? 'text-on-deep-muted' : 'text-muted')}>{tx(plan.blurb, locale)}</p>
                <p className="tnum wordmark mt-5 text-[2rem]">{money(price, locale)}</p>
                <p className={cn('mt-1.5 text-sm', plan.popular ? 'text-on-deep-muted' : 'text-muted')}>
                  {monthly ? (yearly ? d.pricing.billedYearly : d.common.perMonth) : d.common.perPost}
                </p>
                <Link href={target} className={buttonClass({ variant: plan.popular ? 'accent' : 'brand', full: true }, 'mt-6')}>
                  {fmt(d.pricing.choose, { plan: tx(plan.name, locale) })}
                </Link>
                <ul className="mt-6 space-y-3 text-[15px]">
                  {planPoints(plan, d).map((point) => (
                    <li key={point} className="flex gap-2.5">
                      <Check className={cn('mt-1 size-4 shrink-0', plan.popular ? 'text-accent' : 'text-brand')} strokeWidth={3} aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
          <li className="flex flex-col rounded-3xl border border-dashed border-line-strong p-6">
            <h3 className="text-xl">{d.pricing.customTitle}</h3>
            <p className="mt-1 min-h-12 text-[15px] text-muted">{d.pricing.customBlurb}</p>
            <p className="wordmark mt-5 text-[2rem]">{d.pricing.customPrice}</p>
            <p className="mt-1.5 text-sm text-muted">&nbsp;</p>
            <Link href="/contact" className={buttonClass({ variant: 'outline', full: true }, 'mt-6')}>
              {d.pricing.customCta}
            </Link>
            <ul className="mt-6 space-y-3 text-[15px]">
              {d.pricing.customPoints.map((point) => (
                <li key={point} className="flex gap-2.5">
                  <Check className="mt-1 size-4 shrink-0 text-brand" strokeWidth={3} aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </li>
        </ul>

        <section className="mt-16 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <h2 className="display text-3xl md:text-4xl">{d.pricing.faqTitle}</h2>
          <Faq items={d.pricing.faq} />
        </section>
      </div>
    </>
  );
}
