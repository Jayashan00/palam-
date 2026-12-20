'use client';

import { BadgeCheck, ExternalLink } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CompanyMark } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { Link, useI18n } from '@/components/i18n';
import { toast } from '@/components/overlay';
import { Photo } from '@/components/photo';
import { Badge, Button, buttonClass, EmptyState, Field, Input, Panel, Select, statusTone, Textarea } from '@/components/ui';
import { describeCompany, districtName } from '@/data/describe';
import { districts } from '@/data/seed';
import type { CompanySize } from '@/data/types';
import { tx, type L } from '@/i18n/config';
import { useMyCompany, useStore } from '@/lib/store';

const SIZES: CompanySize[] = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

/** Update one language of a trilingual field; empty languages inherit the new text. */
function withLocale(current: L | undefined, locale: keyof L, text: string): L {
  const base = current ?? { en: '', si: '', ta: '' };
  return {
    en: base.en || text,
    si: base.si || text,
    ta: base.ta || text,
    [locale]: text,
  };
}

export default function EmployerCompany() {
  const { d, locale } = useI18n();
  const t = d.employer.company;
  const company = useMyCompany();
  const categories = useStore((s) => s.categories);
  const saveCompany = useStore((s) => s.saveCompany);
  const category = categories.find((c) => c.id === company?.categoryId);
  const defaultAbout = company ? describeCompany(company, category, locale) : '';

  const [form, setForm] = useState(() => ({
    name: company?.name ?? '',
    tagline: tx(company?.tagline, locale),
    about: defaultAbout,
    categoryId: company?.categoryId ?? 'it',
    districtId: company?.districtId ?? 'colombo',
    size: company?.size ?? ('11-50' as CompanySize),
    founded: company?.founded ?? new Date().getFullYear(),
    website: company?.website ?? '',
    color: company?.color ?? '#5b3df5',
  }));

  if (!company) {
    return (
      <div className="rounded-2xl border border-line bg-surface">
        <EmptyState title={d.companies.notFound} />
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    saveCompany({
      id: company.id,
      name: form.name.trim(),
      tagline: withLocale(company.tagline, locale, form.tagline.trim()),
      about: form.about.trim() === defaultAbout.trim() ? company.about : withLocale(company.about, locale, form.about.trim()),
      categoryId: form.categoryId,
      districtId: form.districtId,
      size: form.size,
      founded: form.founded,
      website: form.website.trim(),
      color: form.color,
    });
    toast(d.common.saved);
  };

  return (
    <>
      <DashHeader
        title={d.employer.nav.company}
        sub={t.sub}
        actions={
          <Link href={`/companies/${company.slug}`} className={buttonClass({ variant: 'outline' })}>
            {t.viewPublic} <ExternalLink className="size-4" aria-hidden />
          </Link>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel>
          <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
            <Field label={t.name}>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label={t.website}>
              <Input type="url" value={form.website} placeholder="https://" onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </Field>
            <Field label={t.tagline} className="sm:col-span-2">
              <Input value={form.tagline} maxLength={90} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
            </Field>
            <Field label={t.about} className="sm:col-span-2">
              <Textarea rows={5} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} />
            </Field>
            <Field label={d.companies.industry}>
              <Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tx(c.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={d.companies.headOffice}>
              <Select value={form.districtId} onChange={(e) => setForm({ ...form, districtId: e.target.value })}>
                {districts.map((x) => (
                  <option key={x.id} value={x.id}>
                    {tx(x.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t.size}>
              <Select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value as CompanySize })}>
                {SIZES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.founded}>
              <Input type="number" min={1800} max={new Date().getFullYear()} value={form.founded} onChange={(e) => setForm({ ...form, founded: Number(e.target.value) })} />
            </Field>
            <Field label={t.color}>
              <span className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="h-11 w-16 cursor-pointer rounded-[10px] border border-line-strong bg-surface p-1"
                />
                <span className="tnum text-[15px] text-muted">{form.color}</span>
              </span>
            </Field>
            <div className="sm:col-span-2">
              <Button type="submit">{d.common.save}</Button>
            </div>
          </form>
        </Panel>

        <aside className="self-start overflow-hidden rounded-2xl border border-line bg-surface">
          <Photo id={company.cover} alt="" ratio={0.4} sizes="352px" className="h-28" />
          <div className="px-5 pb-5">
            <CompanyMark company={{ name: form.name || '?', color: form.color }} size={56} className="relative -mt-7 ring-4 ring-surface" />
            <p className="mt-3 flex items-center gap-1.5 text-lg font-semibold">
              {form.name}
              {company.verified && <BadgeCheck className="size-[18px] text-brand" aria-label={d.common.verified} />}
            </p>
            <p className="mt-1 text-[15px] text-muted">{form.tagline}</p>
            <p className="mt-3 text-sm text-muted">
              {tx(categories.find((c) => c.id === form.categoryId)?.name, locale)}, {districtName(form.districtId, locale)}
            </p>
            <p className="mt-3">
              <Badge tone={statusTone[company.status]}>{d.enums.companyStatus[company.status]}</Badge>
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
