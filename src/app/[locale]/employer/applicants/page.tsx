'use client';

import { Download, LayoutGrid, List, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Avatar, DateText, TimeAgo } from '@/components/brand';
import { CandidateProfile } from '@/components/dashboard/candidate';
import { DashHeader } from '@/components/dashboard/shell';
import { DataTable, type Column } from '@/components/data-table';
import { useI18n } from '@/components/i18n';
import { Modal, toast } from '@/components/overlay';
import { Badge, Button, EmptyState, Field, Segmented, Select, statusTone, Textarea } from '@/components/ui';
import type { Application, AppStatus } from '@/data/types';
import { fmt, tx } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { useMyCompany, useStore } from '@/lib/store';

const STAGES: AppStatus[] = ['applied', 'shortlisted', 'interview', 'offered', 'rejected'];

function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  const { d } = useI18n();
  return (
    <span className="inline-flex" role={onChange ? 'radiogroup' : 'img'} aria-label={`${d.employer.applicants.rating}: ${value}/5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={String(n)} onClick={() => onChange(value === n ? 0 : n)} className="p-0.5">
            <Star className={cn('size-5', n <= value ? 'fill-accent text-accent' : 'text-line-strong')} />
          </button>
        ) : (
          <Star key={n} aria-hidden className={cn('size-3.5', n <= value ? 'fill-accent text-accent' : 'text-line-strong')} />
        ),
      )}
    </span>
  );
}

export default function EmployerApplicants() {
  const { d, locale } = useI18n();
  const t = d.employer.applicants;
  const company = useMyCompany();
  const jobs = useStore((s) => s.jobs);
  const applications = useStore((s) => s.applications);
  const users = useStore((s) => s.users);
  const setAppStatus = useStore((s) => s.setAppStatus);
  const patchApp = useStore((s) => s.patchApp);
  const [jobId, setJobId] = useState('');
  const [view, setView] = useState<'board' | 'list'>('board');
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [over, setOver] = useState<AppStatus | null>(null);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('job');
    if (fromUrl) setJobId(fromUrl);
  }, []);

  const myJobs = useMemo(() => jobs.filter((j) => j.companyId === company?.id), [jobs, company?.id]);
  const rows = useMemo(() => {
    const ids = new Set(myJobs.map((j) => j.id));
    return applications
      .filter((a) => ids.has(a.jobId) && (!jobId || a.jobId === jobId))
      .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  }, [applications, myJobs, jobId]);

  const userOf = (a: Application) => users.find((u) => u.id === a.userId);
  const jobOf = (a: Application) => myJobs.find((j) => j.id === a.jobId);
  const current = rows.find((a) => a.id === openId) ?? null;
  const currentUser = current && userOf(current);

  const move = (id: string, status: AppStatus) => {
    setAppStatus(id, status);
    toast(fmt(t.moved, { status: d.enums.appStatus[status] }));
  };
  const open = (a: Application) => {
    setNote(a.note);
    setOpenId(a.id);
  };

  const columns: Column<Application>[] = [
    {
      id: 'name',
      header: d.admin.applications.applicant,
      sort: (a) => userOf(a)?.name ?? '',
      cell: (a) => {
        const user = userOf(a);
        return (
          <button type="button" onClick={() => open(a)} className="flex items-center gap-3 text-left hover:text-brand">
            <Avatar name={user?.name ?? '?'} photo={user?.avatar} size={36} />
            <span>
              <span className="block font-semibold">{user?.name}</span>
              <span className="block text-sm text-muted">{user?.headline}</span>
            </span>
          </button>
        );
      },
    },
    { id: 'job', header: t.appliedFor, sort: (a) => tx(jobOf(a)?.title, locale), cell: (a) => tx(jobOf(a)?.title, locale) },
    { id: 'rating', header: t.rating, sort: (a) => a.rating, cell: (a) => <Stars value={a.rating} /> },
    { id: 'date', header: d.common.date, sort: (a) => a.appliedAt, cell: (a) => <DateText iso={a.appliedAt} year={false} className="tnum whitespace-nowrap" /> },
    {
      id: 'status',
      header: d.common.status,
      sort: (a) => STAGES.indexOf(a.status),
      cell: (a) => (
        <Select aria-label={t.moveTo} value={a.status} onChange={(e) => move(a.id, e.target.value as AppStatus)} className="h-9 w-40 text-sm">
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {d.enums.appStatus[s]}
            </option>
          ))}
        </Select>
      ),
    },
  ];

  return (
    <>
      <DashHeader
        title={d.employer.nav.applicants}
        sub={t.sub}
        actions={
          <>
            <Select aria-label={t.appliedFor} value={jobId} onChange={(e) => setJobId(e.target.value)} className="h-10 w-56 text-sm">
              <option value="">{t.allJobs}</option>
              {myJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {tx(j.title, locale)}
                </option>
              ))}
            </Select>
            <Segmented
              label={d.common.view}
              value={view}
              onChange={setView}
              options={[
                { value: 'board', label: <><LayoutGrid className="size-4" /> {t.board}</> },
                { value: 'list', label: <><List className="size-4" /> {t.list}</> },
              ]}
            />
          </>
        }
      />

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface">
          <EmptyState title={d.employer.noApplicants} body={d.employer.noApplicantsBody} />
        </div>
      ) : view === 'list' ? (
        <DataTable rows={rows} columns={columns} rowKey={(a) => a.id} searchText={(a) => `${userOf(a)?.name} ${jobOf(a)?.title.en}`} pageSize={10} />
      ) : (
        <div className="scroll-clean -mx-4 flex gap-3 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8 xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0">
          {STAGES.map((stage) => {
            const cards = rows.filter((a) => a.status === stage);
            return (
              <section
                key={stage}
                aria-label={d.enums.appStatus[stage]}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(stage);
                }}
                onDragLeave={() => setOver((s) => (s === stage ? null : s))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(null);
                  const id = e.dataTransfer.getData('text/plain');
                  const dropped = rows.find((a) => a.id === id);
                  if (dropped && dropped.status !== stage) move(id, stage);
                }}
                className={cn(
                  'flex w-64 shrink-0 flex-col rounded-2xl border bg-surface-2 transition-colors xl:w-auto',
                  over === stage ? 'border-brand bg-brand-soft' : 'border-line',
                )}
              >
                <header className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2">
                  <Badge tone={statusTone[stage]}>{d.enums.appStatus[stage]}</Badge>
                  <span className="tnum text-sm font-semibold text-muted">{cards.length}</span>
                </header>
                <ul className="flex-1 space-y-2 p-2">
                  {cards.length === 0 && <li className="px-2 py-6 text-center text-sm text-muted">{t.empty}</li>}
                  {cards.map((a) => {
                    const user = userOf(a);
                    return (
                      <li
                        key={a.id}
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', a.id)}
                        className="cursor-grab rounded-xl border border-line bg-surface p-3 shadow-[0_1px_0_var(--line)] active:cursor-grabbing"
                      >
                        <button type="button" onClick={() => open(a)} className="flex w-full items-center gap-2.5 text-left">
                          <Avatar name={user?.name ?? '?'} photo={user?.avatar} size={34} />
                          <span className="min-w-0">
                            <span className="block truncate text-[15px] leading-tight font-semibold">{user?.name}</span>
                            <span className="block truncate text-[13px] text-muted">{tx(jobOf(a)?.title, locale)}</span>
                          </span>
                        </button>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <Stars value={a.rating} />
                          <TimeAgo iso={a.appliedAt} className="text-[13px] text-muted" />
                        </div>
                        <Select aria-label={t.moveTo} value={a.status} onChange={(e) => move(a.id, e.target.value as AppStatus)} className="mt-2.5 h-8 text-[13px]">
                          {STAGES.map((s) => (
                            <option key={s} value={s}>
                              {d.enums.appStatus[s]}
                            </option>
                          ))}
                        </Select>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <Modal
        open={!!current}
        onClose={() => setOpenId(null)}
        title={t.profile}
        side
        footer={
          <Button variant="outline" onClick={() => toast(t.cvToast, 'info')}>
            <Download className="size-4" /> {t.downloadCv}
          </Button>
        }
      >
        {current && currentUser && (
          <div className="space-y-6">
            <CandidateProfile user={currentUser} />
            <div className="space-y-5 border-t border-line pt-5">
              <p className="text-[15px]">
                <span className="text-muted">{t.appliedFor}: </span>
                <span className="font-semibold">{tx(jobOf(current)?.title, locale)}</span>
              </p>
              <div>
                <p className="text-sm font-medium">{t.coverNote}</p>
                <p className="mt-1.5 rounded-xl bg-surface-2 p-3 text-[15px]">{current.coverNote || <span className="text-muted">{t.noCover}</span>}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t.moveTo}>
                  <Select value={current.status} onChange={(e) => move(current.id, e.target.value as AppStatus)}>
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {d.enums.appStatus[s]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div>
                  <p className="mb-1.5 text-sm font-medium">{t.rating}</p>
                  <Stars value={current.rating} onChange={(rating) => patchApp(current.id, { rating })} />
                </div>
              </div>
              <Field label={t.note}>
                <Textarea value={note} placeholder={t.notePh} onChange={(e) => setNote(e.target.value)} />
              </Field>
              <Button
                variant="soft"
                onClick={() => {
                  patchApp(current.id, { note: note.trim() });
                  toast(t.noteSaved);
                }}
              >
                {d.common.save}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
