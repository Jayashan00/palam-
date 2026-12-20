import type { User } from '@/data/types';
import type { Dict } from '@/i18n/dictionaries/en';

/** The checklist behind the "profile strength" meter. */
export function profileTodo(user: User, d: Dict): { done: boolean; label: string }[] {
  const t = d.seeker.todo;
  return [
    { done: !!user.headline?.trim(), label: t.headline },
    { done: !!user.about?.trim(), label: t.about },
    { done: (user.skills?.length ?? 0) >= 3, label: t.skills },
    { done: (user.experience?.length ?? 0) > 0, label: t.experience },
    { done: (user.education?.length ?? 0) > 0, label: t.education },
    { done: !!user.cvName, label: t.cv },
    { done: !!user.phone?.trim(), label: t.phone },
  ];
}
