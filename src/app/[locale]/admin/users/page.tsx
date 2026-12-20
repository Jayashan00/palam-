'use client';

import { Ban, ExternalLink, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Avatar, DateText, TimeAgo } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { useI18n } from '@/components/i18n';
import { ConfirmDialog, Modal, toast } from '@/components/overlay';
import { dashboardPath } from '@/components/site/chrome';
import { Badge, Button, Field, IconButton, Input, Select, statusTone, type Tone } from '@/components/ui';
import { districtName } from '@/data/describe';
import { districts } from '@/data/seed';
import type { AccountStatus, Role, User } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { useMe, useStore } from '@/lib/store';

interface Draft {
  id?: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  districtId: string;
  status: AccountStatus;
  companyId: string;
}
const blank: Draft = { name: '', email: '', phone: '', role: 'seeker', districtId: 'colombo', status: 'active', companyId: '' };
const roleTone: Record<Role, Tone> = { seeker: 'brand', employer: 'info', admin: 'accent' };

export default function AdminUsers() {
  const { d, locale, href } = useI18n();
  const t = d.admin.users;
  const me = useMe()!;
  const router = useRouter();
  const users = useStore((s) => s.users);
  const companies = useStore((s) => s.companies);
  const saveUser = useStore((s) => s.saveUser);
  const setUserStatus = useStore((s) => s.setUserStatus);
  const deleteUser = useStore((s) => s.deleteUser);
  const login = useStore((s) => s.login);
  const [role, setRole] = useState<Role | ''>('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [target, setTarget] = useState<User | null>(null);

  const rows = useMemo(() => users.filter((u) => !role || u.role === role), [users, role]);
  const valid = !!draft && draft.name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email);

  const columns: Column<User>[] = [
    {
      id: 'name',
      header: d.common.name,
      sort: (u) => u.name,
      cell: (u) => (
        <div className="flex min-w-52 items-center gap-3">
          <Avatar name={u.name} photo={u.avatar} size={38} />
          <div className="min-w-0">
            <p className="truncate font-semibold">
              {u.name} {u.id === me.id && <span className="font-normal text-muted">({d.common.you})</span>}
            </p>
            <p className="truncate text-sm text-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    { id: 'role', header: d.common.role, sort: (u) => u.role, cell: (u) => <Badge tone={roleTone[u.role]}>{d.roles[u.role]}</Badge> },
    { id: 'district', header: d.common.district, sort: (u) => districtName(u.districtId, locale), cell: (u) => districtName(u.districtId, locale) },
    { id: 'status', header: d.common.status, sort: (u) => u.status, cell: (u) => <Badge tone={statusTone[u.status]}>{d.enums.account[u.status]}</Badge> },
    { id: 'joined', header: t.joined, sort: (u) => u.createdAt, cell: (u) => <DateText iso={u.createdAt} className="tnum whitespace-nowrap" /> },
    { id: 'active', header: t.lastActive, sort: (u) => u.lastActive, cell: (u) => <TimeAgo iso={u.lastActive} className="whitespace-nowrap text-muted" /> },
    {
      id: 'actions',
      header: d.common.actions,
      align: 'right',
      cell: (u) => {
        const self = u.id === me.id;
        return (
          <div className="flex justify-end">
            <IconButton
              label={d.admin.loginAs}
              disabled={self || u.status === 'suspended'}
              onClick={() => {
                login(u.email);
                router.push(href(dashboardPath[u.role]));
              }}
            >
              <ExternalLink className="size-4" />
            </IconButton>
            <IconButton
              label={d.common.edit}
              onClick={() => setDraft({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, districtId: u.districtId, status: u.status, companyId: u.companyId ?? '' })}
            >
              <Pencil className="size-4" />
            </IconButton>
            {u.status === 'active' ? (
              <IconButton label={self ? t.selfLocked : d.admin.suspend} tone="danger" disabled={self} onClick={() => setUserStatus(u.id, 'suspended')}>
                <Ban className="size-4" />
              </IconButton>
            ) : (
              <IconButton label={d.admin.activate} tone="success" onClick={() => setUserStatus(u.id, 'active')}>
                <RotateCcw className="size-4" />
              </IconButton>
            )}
            <IconButton label={self ? t.selfLocked : d.common.delete} tone="danger" disabled={self} onClick={() => setTarget(u)}>
              <Trash2 className="size-4" />
            </IconButton>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <DashHeader
        title={d.admin.nav.users}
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
        rowKey={(u) => u.id}
        searchText={(u) => `${u.name} ${u.email} ${u.phone}`}
        initialSort={{ id: 'joined', dir: 'desc' }}
        toolbar={
          <Select aria-label={d.common.role} value={role} onChange={(e) => setRole(e.target.value as Role | '')} className="h-10 w-44 text-sm">
            <option value="">{t.allRoles}</option>
            {(['seeker', 'employer', 'admin'] as const).map((r) => (
              <option key={r} value={r}>
                {d.roles[r]}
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
            <Button
              disabled={!valid}
              onClick={() => {
                if (!draft) return;
                saveUser({ ...draft, name: draft.name.trim(), email: draft.email.trim().toLowerCase(), companyId: draft.role === 'employer' && draft.companyId ? draft.companyId : undefined });
                setDraft(null);
                toast(d.common.saved);
              }}
            >
              {draft?.id ? d.common.save : d.common.create}
            </Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={d.common.name}>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label={d.common.email}>
              <Input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </Field>
            <Field label={d.common.phone}>
              <Input type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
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
            <Field label={d.common.role} hint={draft.id === me.id ? t.selfLocked : undefined}>
              <Select value={draft.role} disabled={draft.id === me.id} onChange={(e) => setDraft({ ...draft, role: e.target.value as Role })}>
                {(['seeker', 'employer', 'admin'] as const).map((r) => (
                  <option key={r} value={r}>
                    {d.roles[r]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={d.common.status}>
              <Select value={draft.status} disabled={draft.id === me.id} onChange={(e) => setDraft({ ...draft, status: e.target.value as AccountStatus })}>
                {(['active', 'suspended'] as const).map((s) => (
                  <option key={s} value={s}>
                    {d.enums.account[s]}
                  </option>
                ))}
              </Select>
            </Field>
            {draft.role === 'employer' && (
              <Field label={d.common.company} className="sm:col-span-2">
                <Select value={draft.companyId} onChange={(e) => setDraft({ ...draft, companyId: e.target.value })}>
                  <option value="" />
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        title={fmt(d.common.confirmDelete, { name: target?.name ?? '' })}
        onConfirm={() => {
          if (target) deleteUser(target.id);
          toast(d.common.deleted);
        }}
      />
    </>
  );
}
