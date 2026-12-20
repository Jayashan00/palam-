'use client';

import { FileText, Mail, MapPin, Phone } from 'lucide-react';
import { districtName } from '@/data/describe';
import type { User } from '@/data/types';
import { money } from '@/lib/format';
import { Avatar } from '../brand';
import { useI18n } from '../i18n';
import { Badge } from '../ui';

/** A job seeker's profile as an employer sees it. */
export function CandidateProfile({ user }: { user: User }) {
  const { d, locale } = useI18n();
  const p = d.seeker.profile;
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <Avatar name={user.name} photo={user.avatar} size={64} />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xl font-semibold">
            {user.name}
            {user.openToWork && <Badge tone="success">{p.open}</Badge>}
          </p>
          {user.headline && <p className="mt-0.5 text-[15px] text-muted">{user.headline}</p>}
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden /> {districtName(user.districtId, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="size-4" aria-hidden /> {user.email}
            </span>
            {user.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-4" aria-hidden /> {user.phone}
              </span>
            )}
          </p>
        </div>
      </div>

      {user.about && <p className="text-[15px] leading-relaxed whitespace-pre-line">{user.about}</p>}

      {!!user.expectedSalary && (
        <p className="text-[15px]">
          <span className="text-muted">{d.employer.applicants.expected}: </span>
          <span className="tnum font-semibold">{money(user.expectedSalary, locale)}</span>
        </p>
      )}

      {!!user.skills?.length && (
        <section>
          <h3 className="text-[15px] font-semibold">{p.skills}</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {user.skills.map((skill) => (
              <li key={skill} className="rounded-md bg-brand-soft px-2 py-0.5 text-sm font-medium text-brand-strong">
                {skill}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!user.experience?.length && (
        <section>
          <h3 className="text-[15px] font-semibold">{p.experience}</h3>
          <ul className="mt-2 space-y-3 border-l-2 border-line pl-4">
            {user.experience.map((x) => (
              <li key={x.id}>
                <p className="font-semibold">{x.title}</p>
                <p className="tnum text-sm text-muted">
                  {x.company}, {x.from} – {x.to || p.present}
                </p>
                {x.note && <p className="mt-1 text-[15px]">{x.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!user.education?.length && (
        <section>
          <h3 className="text-[15px] font-semibold">{p.education}</h3>
          <ul className="mt-2 space-y-2">
            {user.education.map((e) => (
              <li key={e.id}>
                <p className="font-semibold">{e.qualification}</p>
                <p className="tnum text-sm text-muted">
                  {e.school}, {e.year}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {user.cvName && (
        <p className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-[15px] font-medium">
          <FileText className="size-4 text-brand" aria-hidden /> {user.cvName}
        </p>
      )}
    </div>
  );
}
