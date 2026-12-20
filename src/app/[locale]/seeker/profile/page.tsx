'use client';

import { FileText, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { CandidateProfile } from '@/components/dashboard/candidate';
import { DashHeader } from '@/components/dashboard/shell';
import { useI18n } from '@/components/i18n';
import { Modal, toast } from '@/components/overlay';
import { Button, EmptyState, Field, IconButton, Input, Panel, Select, Switch, TagInput, Textarea } from '@/components/ui';
import { districts } from '@/data/seed';
import type { Education, Experience } from '@/data/types';
import { tx } from '@/i18n/config';
import { uid } from '@/lib/format';
import { useMe, useStore } from '@/lib/store';

const blankExperience: Experience = { id: '', title: '', company: '', from: '', to: '', note: '' };
const blankEducation: Education = { id: '', school: '', qualification: '', year: '' };

export default function SeekerProfile() {
  const { d, locale } = useI18n();
  const p = d.seeker.profile;
  const me = useMe()!;
  const saveUser = useStore((s) => s.saveUser);
  const fileInput = useRef<HTMLInputElement>(null);

  const [basics, setBasics] = useState({
    name: me.name,
    headline: me.headline ?? '',
    phone: me.phone,
    districtId: me.districtId,
    expectedSalary: me.expectedSalary ?? 0,
    about: me.about ?? '',
  });
  const [exp, setExp] = useState<Experience | null>(null);
  const [edu, setEdu] = useState<Education | null>(null);
  const [preview, setPreview] = useState(false);

  const patch = (data: Parameters<typeof saveUser>[0]) => saveUser({ id: me.id, ...data });
  const experience = me.experience ?? [];
  const education = me.education ?? [];

  const saveExperience = () => {
    if (!exp || !exp.title.trim() || !exp.company.trim()) return;
    patch({
      experience: exp.id ? experience.map((x) => (x.id === exp.id ? exp : x)) : [{ ...exp, id: uid('x') }, ...experience],
    });
    setExp(null);
    toast(d.common.saved);
  };
  const saveEducation = () => {
    if (!edu || !edu.school.trim() || !edu.qualification.trim()) return;
    patch({
      education: edu.id ? education.map((x) => (x.id === edu.id ? edu : x)) : [{ ...edu, id: uid('d') }, ...education],
    });
    setEdu(null);
    toast(d.common.saved);
  };

  return (
    <>
      <DashHeader
        title={d.seeker.nav.profile}
        actions={
          <Button variant="outline" onClick={() => setPreview(true)}>
            {p.preview}
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Panel title={p.basics}>
            <form
              className="grid gap-5 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!basics.name.trim()) return;
                patch({ ...basics, name: basics.name.trim() });
                toast(d.common.saved);
              }}
            >
              <Field label={d.auth.fullName}>
                <Input value={basics.name} onChange={(e) => setBasics({ ...basics, name: e.target.value })} required />
              </Field>
              <Field label={d.common.phone}>
                <Input type="tel" value={basics.phone} onChange={(e) => setBasics({ ...basics, phone: e.target.value })} />
              </Field>
              <Field label={p.headline} className="sm:col-span-2">
                <Input value={basics.headline} placeholder={p.headlinePh} onChange={(e) => setBasics({ ...basics, headline: e.target.value })} />
              </Field>
              <Field label={d.common.district}>
                <Select value={basics.districtId} onChange={(e) => setBasics({ ...basics, districtId: e.target.value })}>
                  {districts.map((x) => (
                    <option key={x.id} value={x.id}>
                      {tx(x.name, locale)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={p.expected}>
                <Input
                  type="number"
                  min={0}
                  step={5000}
                  value={basics.expectedSalary || ''}
                  onChange={(e) => setBasics({ ...basics, expectedSalary: Number(e.target.value) })}
                />
              </Field>
              <Field label={p.about} className="sm:col-span-2">
                <Textarea value={basics.about} placeholder={p.aboutPh} onChange={(e) => setBasics({ ...basics, about: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit">{d.common.save}</Button>
              </div>
            </form>
          </Panel>

          <Panel
            title={p.experience}
            bodyClassName="p-0"
            action={
              <Button variant="soft" size="sm" onClick={() => setExp(blankExperience)}>
                <Plus className="size-4" /> {p.addExperience}
              </Button>
            }
          >
            {experience.length === 0 ? (
              <EmptyState title={p.noneYet} />
            ) : (
              <ul className="divide-y divide-line">
                {experience.map((x) => (
                  <li key={x.id} className="flex gap-3 px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{x.title}</p>
                      <p className="tnum text-sm text-muted">
                        {x.company}, {x.from} – {x.to || p.present}
                      </p>
                      {x.note && <p className="mt-1.5 text-[15px]">{x.note}</p>}
                    </div>
                    <IconButton label={d.common.edit} onClick={() => setExp(x)}>
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton
                      label={d.common.delete}
                      tone="danger"
                      onClick={() => {
                        patch({ experience: experience.filter((e) => e.id !== x.id) });
                        toast(d.common.deleted);
                      }}
                    >
                      <Trash2 className="size-4" />
                    </IconButton>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title={p.education}
            bodyClassName="p-0"
            action={
              <Button variant="soft" size="sm" onClick={() => setEdu(blankEducation)}>
                <Plus className="size-4" /> {p.addEducation}
              </Button>
            }
          >
            {education.length === 0 ? (
              <EmptyState title={p.noneYet} />
            ) : (
              <ul className="divide-y divide-line">
                {education.map((x) => (
                  <li key={x.id} className="flex gap-3 px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{x.qualification}</p>
                      <p className="tnum text-sm text-muted">
                        {x.school}, {x.year}
                      </p>
                    </div>
                    <IconButton label={d.common.edit} onClick={() => setEdu(x)}>
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton
                      label={d.common.delete}
                      tone="danger"
                      onClick={() => {
                        patch({ education: education.filter((e) => e.id !== x.id) });
                        toast(d.common.deleted);
                      }}
                    >
                      <Trash2 className="size-4" />
                    </IconButton>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-6 self-start">
          <Panel>
            <Switch checked={!!me.openToWork} onChange={(v) => patch({ openToWork: v })} label={p.open} description={p.openSub} />
          </Panel>
          <Panel title={p.skills}>
            <TagInput value={me.skills ?? []} onChange={(skills) => patch({ skills })} placeholder={p.skillPh} />
          </Panel>
          <Panel title={p.cv}>
            {me.cvName ? (
              <p className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-[15px] font-medium">
                <FileText className="size-5 shrink-0 text-brand" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{me.cvName}</span>
              </p>
            ) : (
              <p className="text-[15px] text-muted">{p.cvBody}</p>
            )}
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.doc,.docx"
              className="sr-only"
              aria-label={p.upload}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                patch({ cvName: file.name });
                toast(p.cvUploaded);
                e.target.value = '';
              }}
            />
            <Button variant="outline" full className="mt-4" onClick={() => fileInput.current?.click()}>
              <Upload className="size-4" /> {me.cvName ? p.replace : p.upload}
            </Button>
            {me.cvName && <p className="mt-2 text-sm text-muted">{p.cvBody}</p>}
          </Panel>
        </div>
      </div>

      <Modal
        open={!!exp}
        onClose={() => setExp(null)}
        title={p.addExperience}
        footer={
          <>
            <Button variant="outline" onClick={() => setExp(null)}>
              {d.common.cancel}
            </Button>
            <Button onClick={saveExperience}>{d.common.save}</Button>
          </>
        }
      >
        {exp && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={p.jobTitle}>
              <Input value={exp.title} onChange={(e) => setExp({ ...exp, title: e.target.value })} />
            </Field>
            <Field label={p.employer}>
              <Input value={exp.company} onChange={(e) => setExp({ ...exp, company: e.target.value })} />
            </Field>
            <Field label={p.from}>
              <Input inputMode="numeric" maxLength={4} value={exp.from} onChange={(e) => setExp({ ...exp, from: e.target.value })} />
            </Field>
            <Field label={p.to} hint={p.toHint}>
              <Input inputMode="numeric" maxLength={4} value={exp.to} onChange={(e) => setExp({ ...exp, to: e.target.value })} />
            </Field>
            <Field label={p.whatYouDid} className="sm:col-span-2">
              <Textarea value={exp.note} onChange={(e) => setExp({ ...exp, note: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>

      <Modal
        open={!!edu}
        onClose={() => setEdu(null)}
        title={p.addEducation}
        footer={
          <>
            <Button variant="outline" onClick={() => setEdu(null)}>
              {d.common.cancel}
            </Button>
            <Button onClick={saveEducation}>{d.common.save}</Button>
          </>
        }
      >
        {edu && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={p.qualification} className="sm:col-span-2">
              <Input value={edu.qualification} onChange={(e) => setEdu({ ...edu, qualification: e.target.value })} />
            </Field>
            <Field label={p.school}>
              <Input value={edu.school} onChange={(e) => setEdu({ ...edu, school: e.target.value })} />
            </Field>
            <Field label={p.year}>
              <Input inputMode="numeric" maxLength={4} value={edu.year} onChange={(e) => setEdu({ ...edu, year: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>

      <Modal open={preview} onClose={() => setPreview(false)} title={p.preview} size="lg">
        <CandidateProfile user={me} />
      </Modal>
    </>
  );
}
