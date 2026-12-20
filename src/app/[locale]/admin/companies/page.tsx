'use client';

import { BadgeCheck, Ban, Check, Eye, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CompanyMark } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { Link, useI18n } from '@/components/i18n';
import { ConfirmDialog, Modal, toast } from '@/components/overlay';
import { Badge, Button, Field, IconButton, Input, Select, statusTone, Switch } from '@/components/ui';
import { districts } from '@/data/seed';
import type { Company, CompanySize, CompanyStatus } from '@/data/types';
import { fmt, same, tx } from '@/i18n/config';
import { useStore } from '@/lib/store';

const SIZES: CompanySize[] = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

interface Draft {
  id?: string;
  name: string;
  categoryId: string;
  districtId: string;
  size: CompanySize;
  website: string;
  planId: string;
  credits: number;
  featuredCredits: number;
  status: CompanyStatus;
  verified: boolean;
  ownerId: string;
}

export default function AdminCompanies() {
  const { d, locale } = useI18n();
  const t = d.admin.companies;
  const companies = useStore((s) => s.companies);
  const categories = useStore((s) => s.categories);
  const plans = useStore((s) => s.plans);
  const users = useStore((s) => s.users);
  const jobs = useStore((s) => s.jobs);
  const saveCompany = useStore((s) => s.saveCompany);
  const saveUser = useStore((s) => s.saveUser);
  const setCompanyStatus = useStore((s) => s.setCompanyStatus);
  const verifyCompany = useStore((s) => s.verifyCompany);
  const deleteCompany = useStore((s) => s.deleteCompany);
  const [status, setStatus] = useState<CompanyStatus | ''>('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [target, setTarget] = useState<Company | null>(null);

  const rows = useMemo(() => companies.filter((c) => !status || c.status === status), [companies, status]);
  const liveJobs = (id: string) => jobs.filter((j) => j.companyId === id && j.status === 'active').length;
  const employers = users.filter((u) => u.role === 'employer');
  const blank: Draft = {
    name: '', categoryId: categories[0]?.id ?? 'it', districtId: 'colombo', size: '11-50', website: '',
    planId: '', credits: 0, featuredCredits: 0, status: 'active', verified: true, ownerId: '',
  };

  const columns: Column<Company>[] = [
    {
      id: 'name',
      header: d.common.company,
      sort: (c) => c.name,
      cell: (c) => (
        <div className="flex min-w-56 items-center gap-3">
          <CompanyMark company={c} size={38} />
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-semibold">
              <span className="truncate">{c.name}</span>
              {c.verified && <BadgeCheck className="size-4 shrink-0 text-brand" aria-label={d.common.verified} />}
            </p>
            <p className="truncate text-sm text-muted">{users.find((u) => u.id === c.ownerId)?.name ?? t.noOwner}</p>
          </div>
        </div>
      ),
    },
    { id: 'field', header: d.common.category, sort: (c) => tx(categories.find((x) => x.id === c.categoryId)?.short, locale), cell: (c) => tx(categories.find((x) => x.id === c.categoryId)?.short, locale) },
    { id: 'plan', header: t.plan, sort: (c) => c.planId ?? '', cell: (c) => tx(plans.find((p) => p.id === c.planId)?.name, locale) || <span className="text-muted">{d.employer.billing.noPlan}</span> },
    { id: 'credits', header: t.credits, align: 'right', sort: (c) => c.credits, cell: (c) => <span className="tnum">{c.credits}</span> },
    { id: 'jobs', header: t.liveJobs, align: 'right', sort: (c) => liveJobs(c.id), cell: (c) => <span className="tnum">{liveJobs(c.id)}</span> },
    { id: 'status', header: d.common.status, sort: (c) => c.status, cell: (c) => <Badge tone={statusTone[c.status]}>{d.enums.companyStatus[c.status]}</Badge> },
    {
      id: 'actions',
      header: d.common.actions,
      align: 'right',
      cell: (c) => (
        <div className="flex justify-end">
          <Link href={`/companies/${c.slug}`} aria-label={d.common.view} title={d.common.view} className="inline-grid size-9 place-items-center rounded-lg text-muted hover:bg-brand-soft hover:text-brand-strong">
            <Eye className="size-4" />
          </Link>
          {c.status === 'pending' ? (
            <IconButton
              label={d.admin.approve}
              tone="success"
              onClick={() => {
                verifyCompany(c.id, true);
                toast(d.admin.approved);
              }}
            >
              <Check className="size-4" />
            </IconButton>
          ) : (
            <IconButton label={c.verified ? d.admin.unverify : d.admin.verify} onClick={() => verifyCompany(c.id, !c.verified)}>
              <BadgeCheck className={c.verified ? 'size-4 text-brand' : 'size-4'} />
            </IconButton>
          )}
          <IconButton
            label={d.common.edit}
            onClick={() =>
              setDraft({
                id: c.id, name: c.name, categoryId: c.categoryId, districtId: c.districtId, size: c.size, website: c.website,
                planId: c.planId ?? '', credits: c.credits, featuredCredits: c.featuredCredits, status: c.status, verified: c.verified, ownerId: c.ownerId,
              })
            }
          >
            <Pencil className="size-4" />
          </IconButton>
          {c.status === 'suspended' ? (
            <IconButton label={d.admin.activate} tone="success" onClick={() => setCompanyStatus(c.id, 'active')}>
              <RotateCcw className="size-4" />
            </IconButton>
          ) : (
            <IconButton label={d.admin.suspend} tone="danger" onClick={() => setCompanyStatus(c.id, 'suspended')}>
              <Ban className="size-4" />
            </IconButton>
          )}
          <IconButton label={d.common.delete} tone="danger" onClick={() => setTarget(c)}>
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      ),
    },
  ];

  const submit = () => {
    if (!draft || draft.name.trim().length < 2) return;
    const { planId, ...rest } = draft;
    const id = saveCompany({
      ...rest,
      name: draft.name.trim(),
      planId: planId || null,
      ...(draft.id ? {} : { tagline: same('') }),
    });
    if (draft.ownerId) saveUser({ id: draft.ownerId, companyId: id });
    setDraft(null);
    toast(d.common.saved);
  };

  return (
    <>
      <DashHeader
        title={d.admin.nav.companies}
        sub={t.sub}
        actions={
          <Button onClick={() => setDraft(blank)}>
            <Plus className="size-4" /> {t.add}
          </Button>
        }
      />
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(c) => c.id}
        searchText={(c) => `${c.name} ${users.find((u) => u.id === c.ownerId)?.name ?? ''}`}
        toolbar={
          <Select aria-label={d.common.status} value={status} onChange={(e) => setStatus(e.target.value as CompanyStatus | '')} className="h-10 w-48 text-sm">
            <option value="">{d.admin.jobs.allStatuses}</option>
            {(['active', 'pending', 'suspended'] as const).map((s) => (
              <option key={s} value={s}>
                {d.enums.companyStatus[s]}
              </option>
            ))}
          </Select>
        }
      />

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? t.edit : t.add}
        footer={
          <>
            <Button variant="outline" onClick={() => setDraft(null)}>
              {d.common.cancel}
            </Button>
            <Button onClick={submit}>{draft?.id ? d.common.save : d.common.create}</Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={d.employer.company.name} className="sm:col-span-2">
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label={d.common.category}>
              <Select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tx(c.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={d.common.district}>
              <Select value={draft.districtId} onChange={(e) => setDraft({ ...draft, districtId: e.target.value })}>
                {districts.map((x) => (
                  <option key={x.id} value={x.id}>
                    {tx(x.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={d.employer.company.size}>
              <Select value={draft.size} onChange={(e) => setDraft({ ...draft, size: e.target.value as CompanySize })}>
                {SIZES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <Field label={d.employer.company.website}>
              <Input type="url" value={draft.website} placeholder="https://" onChange={(e) => setDraft({ ...draft, website: e.target.value })} />
            </Field>
            <Field label={t.owner}>
              <Select value={draft.ownerId} onChange={(e) => setDraft({ ...draft, ownerId: e.target.value })}>
                <option value="">{t.noOwner}</option>
                {employers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t.plan}>
              <Select value={draft.planId} onChange={(e) => setDraft({ ...draft, planId: e.target.value })}>
                <option value="">{d.employer.billing.noPlan}</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {tx(p.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t.credits}>
              <Input type="number" min={0} value={draft.credits} onChange={(e) => setDraft({ ...draft, credits: Math.max(0, Number(e.target.value)) })} />
            </Field>
            <Field label={t.featuredCredits}>
              <Input type="number" min={0} value={draft.featuredCredits} onChange={(e) => setDraft({ ...draft, featuredCredits: Math.max(0, Number(e.target.value)) })} />
            </Field>
            <Field label={d.common.status}>
              <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as CompanyStatus })}>
                {(['active', 'pending', 'suspended'] as const).map((s) => (
                  <option key={s} value={s}>
                    {d.enums.companyStatus[s]}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="self-end pb-2.5">
              <Switch checked={draft.verified} onChange={(v) => setDraft({ ...draft, verified: v })} label={d.common.verified} />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={fmt(d.common.confirmDelete, { name: target?.name ?? '' })}
        body={t.deleteBody}
        onConfirm={() => {
          if (target) deleteCompany(target.id);
          toast(d.common.deleted);
        }}
      />
    </>
  );
}
