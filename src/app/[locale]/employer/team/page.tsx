'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar } from '@/components/brand';
import { DashHeader } from '@/components/dashboard/shell';
import { useI18n } from '@/components/i18n';
import { Modal, toast } from '@/components/overlay';
import { Badge, Button, Field, IconButton, Input, Select } from '@/components/ui';
import type { TeamMember, TeamRole } from '@/data/types';
import { fmt } from '@/i18n/config';
import { useMyCompany, useStore } from '@/lib/store';

type Draft = Omit<TeamMember, 'id'> & { id?: string };

export default function EmployerTeam() {
  const { d } = useI18n();
  const t = d.employer.team;
  const company = useMyCompany();
  const team = useStore((s) => s.team);
  const plans = useStore((s) => s.plans);
  const saveMember = useStore((s) => s.saveMember);
  const deleteMember = useStore((s) => s.deleteMember);
  const [draft, setDraft] = useState<Draft | null>(null);

  const members = useMemo(() => team.filter((m) => m.companyId === company?.id), [team, company?.id]);
  const seats = Math.max(1, plans.find((p) => p.id === company?.planId)?.seats ?? 1);
  const full = members.length >= seats;
  const valid = !!draft && draft.name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email);

  return (
    <>
      <DashHeader
        title={d.employer.nav.team}
        sub={t.sub}
        actions={
          <Button
            onClick={() =>
              full ? toast(t.full, 'error') : setDraft({ companyId: company?.id ?? '', name: '', email: '', role: 'recruiter' })
            }
          >
            <Plus className="size-4" /> {t.invite}
          </Button>
        }
      />

      <div className="rounded-2xl border border-line bg-surface">
        <div className="border-b border-line px-5 py-4">
          <p className="tnum text-[15px] font-medium">{fmt(t.seats, { used: members.length, total: seats })}</p>
          <div className="mt-2 h-2 max-w-xs rounded-full bg-[var(--grid)]">
            <div className="h-2 rounded-full bg-brand" style={{ width: `${Math.min(100, (members.length / seats) * 100)}%` }} />
          </div>
        </div>
        <ul className="divide-y divide-line">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-5 py-3.5">
              <Avatar name={m.name} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{m.name}</p>
                <p className="truncate text-sm text-muted">{m.email}</p>
              </div>
              <Badge tone={m.role === 'owner' ? 'accent' : m.role === 'recruiter' ? 'brand' : 'neutral'}>{d.enums.teamRole[m.role]}</Badge>
              <IconButton label={d.common.edit} disabled={m.role === 'owner'} onClick={() => setDraft(m)}>
                <Pencil className="size-4" />
              </IconButton>
              <IconButton
                label={m.role === 'owner' ? t.ownerLocked : d.common.remove}
                tone="danger"
                disabled={m.role === 'owner'}
                onClick={() => {
                  deleteMember(m.id);
                  toast(d.common.deleted);
                }}
              >
                <Trash2 className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      </div>

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? t.edit : t.invite}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDraft(null)}>
              {d.common.cancel}
            </Button>
            <Button
              disabled={!valid}
              onClick={() => {
                if (!draft) return;
                saveMember({ ...draft, name: draft.name.trim(), email: draft.email.trim() });
                setDraft(null);
                toast(t.invited);
              }}
            >
              {d.common.save}
            </Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-5">
            <Field label={d.common.name}>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label={d.common.email}>
              <Input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </Field>
            <Field label={d.common.role}>
              <Select value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as TeamRole })}>
                {(['recruiter', 'viewer'] as const).map((r) => (
                  <option key={r} value={r}>
                    {d.enums.teamRole[r]}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
