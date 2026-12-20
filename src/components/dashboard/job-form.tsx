'use client';

import { describeJob } from '@/data/describe';
import { districts } from '@/data/seed';
import type { Company, Job, JobType, Level, WorkMode } from '@/data/types';
import { same, tx, type Locale } from '@/i18n/config';
import { jobTypes, levels, workModes } from '@/lib/search';
import type { JobDraft } from '@/lib/store';
import { useStore } from '@/lib/store';
import { useI18n } from '../i18n';
import { Field, Input, Select, Switch, TagInput, Textarea } from '../ui';

export interface JobFormState {
  title: string;
  titleSi: string;
  titleTa: string;
  companyId: string;
  categoryId: string;
  districtId: string;
  type: JobType;
  mode: WorkMode;
  level: Level;
  salaryMin: number;
  salaryMax: number;
  showSalary: boolean;
  skills: string[];
  openings: number;
  deadline: string;
  urgent: boolean;
  summary: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
}

const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

export function blankJob(company: Company | null | undefined): JobFormState {
  return {
    title: '',
    titleSi: '',
    titleTa: '',
    companyId: company?.id ?? '',
    categoryId: company?.categoryId ?? 'it',
    districtId: company?.districtId ?? 'colombo',
    type: 'full-time',
    mode: 'onsite',
    level: 'mid',
    salaryMin: 80000,
    salaryMax: 120000,
    showSalary: true,
    skills: [],
    openings: 1,
    deadline: inDays(30),
    urgent: false,
    summary: '',
    responsibilities: '',
    requirements: '',
    benefits: '',
  };
}

export function fromJob(job: Job, company: Company | undefined, locale: Locale, trilingual = false): JobFormState {
  const text = describeJob(job, company, locale);
  return {
    title: trilingual ? job.title.en : tx(job.title, locale),
    titleSi: job.title.si,
    titleTa: job.title.ta,
    companyId: job.companyId,
    categoryId: job.categoryId,
    districtId: job.districtId,
    type: job.type,
    mode: job.mode,
    level: job.level,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    showSalary: job.showSalary,
    skills: job.skills,
    openings: job.openings,
    deadline: job.deadline.slice(0, 10),
    urgent: job.urgent,
    summary: text.summary,
    responsibilities: text.responsibilities.join('\n'),
    requirements: text.requirements.join('\n'),
    benefits: text.benefits.join('\n'),
  };
}

/**
 * Turn the form into what the store saves. A sample job keeps its three
 * translations unless the employer actually rewrote the title or the text.
 */
export function toDraft(state: JobFormState, original: Job | undefined, company: Company | undefined, locale: Locale, trilingual = false): JobDraft {
  const title = state.title.trim();
  const keepTitle = original && !trilingual && title === tx(original.title, locale);
  const before = original ? fromJob(original, company, locale) : null;
  const textChanged =
    !before ||
    before.summary !== state.summary ||
    before.responsibilities !== state.responsibilities ||
    before.requirements !== state.requirements ||
    before.benefits !== state.benefits;

  return {
    id: original?.id,
    title: keepTitle
      ? original.title
      : trilingual
        ? { en: title, si: state.titleSi.trim() || title, ta: state.titleTa.trim() || title }
        : same(title),
    companyId: state.companyId,
    categoryId: state.categoryId,
    districtId: state.districtId,
    type: state.type,
    mode: state.mode,
    level: state.level,
    salaryMin: state.salaryMin,
    salaryMax: state.salaryMax,
    showSalary: state.showSalary,
    skills: state.skills,
    openings: Math.max(1, state.openings),
    deadline: new Date(`${state.deadline}T18:00:00`).toISOString(),
    urgent: state.urgent,
    custom:
      textChanged || original?.custom
        ? {
            summary: state.summary.trim(),
            responsibilities: lines(state.responsibilities),
            requirements: lines(state.requirements),
            benefits: lines(state.benefits),
          }
        : undefined,
  };
}

export function validateJob(state: JobFormState): 'title' | 'summary' | 'salary' | 'company' | null {
  if (!state.companyId) return 'company';
  if (state.title.trim().length < 3) return 'title';
  if (state.salaryMax < state.salaryMin) return 'salary';
  if (state.summary.trim().length < 10) return 'summary';
  return null;
}

export function JobFields({
  value,
  onChange,
  showErrors,
  asAdmin = false,
}: {
  value: JobFormState;
  onChange: (next: JobFormState) => void;
  showErrors: boolean;
  asAdmin?: boolean;
}) {
  const { d, locale } = useI18n();
  const f = d.employer.form;
  const categories = useStore((s) => s.categories);
  const companies = useStore((s) => s.companies);
  const set = (patch: Partial<JobFormState>) => onChange({ ...value, ...patch });
  const error = showErrors ? validateJob(value) : null;

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg">{f.steps[0]}</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {asAdmin && (
            <Field label={d.common.company} className="sm:col-span-2" error={error === 'company' && d.common.required}>
              <Select value={value.companyId} onChange={(e) => set({ companyId: e.target.value })}>
                <option value="" />
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={asAdmin ? d.admin.jobs.titleEn : f.title} className="sm:col-span-2" error={error === 'title' && d.common.required}>
            <Input value={value.title} placeholder={f.titlePh} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          {asAdmin && (
            <>
              <Field label={d.admin.jobs.titleSi}>
                <Input lang="si" value={value.titleSi} onChange={(e) => set({ titleSi: e.target.value })} />
              </Field>
              <Field label={d.admin.jobs.titleTa}>
                <Input lang="ta" value={value.titleTa} onChange={(e) => set({ titleTa: e.target.value })} />
              </Field>
            </>
          )}
          <Field label={d.jobs.category}>
            <Select value={value.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {tx(c.name, locale)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={d.jobs.district}>
            <Select value={value.districtId} onChange={(e) => set({ districtId: e.target.value })}>
              {districts.map((x) => (
                <option key={x.id} value={x.id}>
                  {tx(x.name, locale)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={d.jobs.type}>
            <Select value={value.type} onChange={(e) => set({ type: e.target.value as JobType })}>
              {jobTypes.map((t) => (
                <option key={t} value={t}>
                  {d.enums.jobType[t]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={d.jobs.mode}>
            <Select value={value.mode} onChange={(e) => set({ mode: e.target.value as WorkMode })}>
              {workModes.map((m) => (
                <option key={m} value={m}>
                  {d.enums.mode[m]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={d.jobs.level}>
            <Select value={value.level} onChange={(e) => set({ level: e.target.value as Level })}>
              {levels.map((l) => (
                <option key={l} value={l}>
                  {d.enums.level[l]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={f.openings}>
            <Input type="number" min={1} value={value.openings} onChange={(e) => set({ openings: Number(e.target.value) })} />
          </Field>
          <Field label={f.salaryMin}>
            <Input type="number" min={0} step={5000} value={value.salaryMin} onChange={(e) => set({ salaryMin: Number(e.target.value) })} />
          </Field>
          <Field label={f.salaryMax} error={error === 'salary' && f.salaryOrder}>
            <Input type="number" min={0} step={5000} value={value.salaryMax} onChange={(e) => set({ salaryMax: Number(e.target.value) })} />
          </Field>
          <Field label={f.deadline}>
            <Input type="date" value={value.deadline} min={inDays(1)} onChange={(e) => set({ deadline: e.target.value })} />
          </Field>
          <Field label={f.skills}>
            <TagInput value={value.skills} onChange={(skills) => set({ skills })} placeholder={f.skillsPh} />
          </Field>
          <div className="space-y-4 rounded-xl border border-line bg-surface-2 p-4 sm:col-span-2">
            <Switch checked={value.showSalary} onChange={(v) => set({ showSalary: v })} label={f.showSalary} description={f.showSalarySub} />
            <Switch checked={value.urgent} onChange={(v) => set({ urgent: v })} label={f.urgent} />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg">{f.steps[1]}</h2>
        <div className="mt-4 grid gap-5">
          <Field label={f.summary} error={error === 'summary' && d.common.required}>
            <Textarea value={value.summary} placeholder={f.summaryPh} onChange={(e) => set({ summary: e.target.value })} />
          </Field>
          <Field label={f.responsibilities} hint={f.onePerLine}>
            <Textarea value={value.responsibilities} onChange={(e) => set({ responsibilities: e.target.value })} />
          </Field>
          <Field label={f.requirements} hint={f.onePerLine}>
            <Textarea value={value.requirements} onChange={(e) => set({ requirements: e.target.value })} />
          </Field>
          <Field label={f.benefits} hint={f.onePerLine}>
            <Textarea value={value.benefits} onChange={(e) => set({ benefits: e.target.value })} />
          </Field>
        </div>
      </section>
    </div>
  );
}
