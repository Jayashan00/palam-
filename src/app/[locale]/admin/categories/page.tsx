'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { CategoryIcon, categoryIcons } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { useI18n } from '@/components/i18n';
import { Modal, toast } from '@/components/overlay';
import { Photo } from '@/components/photo';
import { Button, Field, IconButton, Input, Select } from '@/components/ui';
import type { Category } from '@/data/types';
import type { L } from '@/i18n/config';
import { useStore } from '@/lib/store';

const blank: Category = { id: '', name: { en: '', si: '', ta: '' }, short: { en: '', si: '', ta: '' }, icon: 'other', image: 3184356 };

export default function AdminCategories() {
  const { d } = useI18n();
  const t = d.admin.categories;
  const categories = useStore((s) => s.categories);
  const jobs = useStore((s) => s.jobs);
  const saveCategory = useStore((s) => s.saveCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const [draft, setDraft] = useState<{ value: Category; isNew: boolean } | null>(null);
  const [error, setError] = useState('');

  const count = (id: string) => jobs.filter((j) => j.categoryId === id).length;
  const fill = (text: L): L => ({ en: text.en.trim(), si: text.si.trim() || text.en.trim(), ta: text.ta.trim() || text.en.trim() });

  const columns: Column<Category>[] = [
    {
      id: 'name',
      header: d.common.name,
      sort: (c) => c.name.en,
      cell: (c) => (
        <div className="flex min-w-56 items-center gap-3">
          <Photo id={c.image} alt="" ratio={1} sizes="80px" className="arch h-12 w-9 shrink-0" />
          <div>
            <p className="flex items-center gap-2 font-semibold">
              <CategoryIcon icon={c.icon} className="size-4 text-brand" /> {c.name.en}
            </p>
            <p className="tnum text-sm text-muted">{c.id}</p>
          </div>
        </div>
      ),
    },
    { id: 'si', header: 'සිංහල', cell: (c) => <span lang="si">{c.name.si}</span> },
    { id: 'ta', header: 'தமிழ்', cell: (c) => <span lang="ta">{c.name.ta}</span> },
    { id: 'jobs', header: t.jobs, align: 'right', sort: (c) => count(c.id), cell: (c) => <span className="tnum">{count(c.id)}</span> },
    {
      id: 'actions',
      header: d.common.actions,
      align: 'right',
      cell: (c) => (
        <div className="flex justify-end">
          <IconButton
            label={d.common.edit}
            onClick={() => {
              setError('');
              setDraft({ value: c, isNew: false });
            }}
          >
            <Pencil className="size-4" />
          </IconButton>
          <IconButton
            label={d.common.delete}
            tone="danger"
            onClick={() => (deleteCategory(c.id) ? toast(d.common.deleted) : toast(t.inUse, 'error'))}
          >
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      ),
    },
  ];

  const submit = () => {
    if (!draft) return;
    const value = { ...draft.value, id: draft.value.id.trim().toLowerCase().replace(/[^a-z0-9-]/g, ''), name: fill(draft.value.name), short: fill(draft.value.short) };
    if (!value.id || !value.name.en) return setError(d.common.required);
    if (!value.short.en) value.short = value.name;
    if (!saveCategory(value, draft.isNew)) return setError(t.duplicate);
    setDraft(null);
    toast(d.common.saved);
  };

  const text = (key: 'name' | 'short', lang: keyof L, label: string) =>
    draft && (
      <Field label={label}>
        <Input
          lang={lang}
          value={draft.value[key][lang]}
          onChange={(e) => setDraft({ ...draft, value: { ...draft.value, [key]: { ...draft.value[key], [lang]: e.target.value } } })}
        />
      </Field>
    );

  return (
    <>
      <DashHeader
        title={d.admin.nav.categories}
        sub={t.sub}
        actions={
          <Button
            onClick={() => {
              setError('');
              setDraft({ value: blank, isNew: true });
            }}
          >
            <Plus className="size-4" /> {t.add}
          </Button>
        }
      />
      <DataTable rows={categories} columns={columns} rowKey={(c) => c.id} searchText={(c) => `${c.id} ${c.name.en} ${c.name.si} ${c.name.ta}`} pageSize={12} />

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.isNew ? t.add : t.edit}
        size="lg"
        footer={
          <>
            {error && (
              <p role="alert" className="mr-auto text-sm text-danger">
                {error}
              </p>
            )}
            <Button variant="outline" onClick={() => setDraft(null)}>
              {d.common.cancel}
            </Button>
            <Button onClick={submit}>{draft?.isNew ? d.common.create : d.common.save}</Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label={t.id} hint={t.idHint}>
              <Input value={draft.value.id} disabled={!draft.isNew} onChange={(e) => setDraft({ ...draft, value: { ...draft.value, id: e.target.value } })} />
            </Field>
            <Field label={t.icon}>
              <Select value={draft.value.icon} onChange={(e) => setDraft({ ...draft, value: { ...draft.value, icon: e.target.value } })}>
                {Object.keys(categoryIcons).map((key) => (
                  <option key={key}>{key}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.photo}>
              <Input
                type="number"
                value={draft.value.image}
                onChange={(e) => setDraft({ ...draft, value: { ...draft.value, image: Number(e.target.value) } })}
              />
            </Field>
            {text('name', 'en', d.admin.plans.nameEn)}
            {text('name', 'si', d.admin.plans.nameSi)}
            {text('name', 'ta', d.admin.plans.nameTa)}
            {text('short', 'en', `${t.short} (EN)`)}
            {text('short', 'si', `${t.short} (සිං)`)}
            {text('short', 'ta', `${t.short} (தமிழ்)`)}
          </div>
        )}
      </Modal>
    </>
  );
}
