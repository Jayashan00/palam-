import type { Plan } from '@/data/types';
import { fmt } from '@/i18n/config';
import type { Dict } from '@/i18n/dictionaries/en';

/** The bullet points for a plan, written from its numbers so admin edits show up everywhere. */
export function planPoints(plan: Plan, d: Dict): string[] {
  const p = d.pricing;
  return [
    plan.billing === 'post' || plan.posts === 1 ? (plan.posts === 1 ? p.postsOne : fmt(p.posts, { n: plan.posts })) : fmt(p.posts, { n: plan.posts }),
    plan.featured === 1 ? p.featuredOne : plan.featured > 1 ? fmt(p.featured, { n: plan.featured }) : '',
    plan.seats === 1 ? p.seatsOne : fmt(p.seats, { n: plan.seats }),
    fmt(p.days, { n: plan.days }),
    p.trilingual,
    plan.tracking ? p.tracking : '',
    plan.analytics ? p.analytics : '',
    plan.prioritySupport ? p.support : '',
  ].filter(Boolean);
}

export const YEARLY_DISCOUNT = 0.8;
