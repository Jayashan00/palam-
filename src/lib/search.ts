import type { Category, Company, Job, JobType, Level, WorkMode } from '@/data/types';

export type JobSort = 'newest' | 'salary' | 'deadline';

export interface JobFilters {
  q: string;
  category: string;
  district: string;
  types: JobType[];
  modes: WorkMode[];
  levels: Level[];
  minSalary: number;
  days: number;
  featured: boolean;
  sort: JobSort;
  page: number;
}

export const emptyFilters: JobFilters = {
  q: '',
  category: '',
  district: '',
  types: [],
  modes: [],
  levels: [],
  minSalary: 0,
  days: 0,
  featured: false,
  sort: 'newest',
  page: 1,
};

const JOB_TYPES: JobType[] = ['full-time', 'part-time', 'contract', 'internship'];
const MODES: WorkMode[] = ['onsite', 'hybrid', 'remote'];
const LEVELS: Level[] = ['entry', 'mid', 'senior', 'lead'];
export const jobTypes = JOB_TYPES;
export const workModes = MODES;
export const levels = LEVELS;

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const list = <T extends string>(v: string | string[] | undefined, allowed: T[]) =>
  first(v)
    .split(',')
    .filter((x): x is T => (allowed as string[]).includes(x));

/** Read filters from the URL (?q=&category=&district=&type=a,b&mode=&level=&salary=&days=&featured=1&sort=&page=). */
export function parseFilters(params: Params): JobFilters {
  const sort = first(params.sort);
  return {
    q: first(params.q).slice(0, 80),
    category: first(params.category),
    district: first(params.district),
    types: list(params.type, JOB_TYPES),
    modes: list(params.mode, MODES),
    levels: list(params.level, LEVELS),
    minSalary: Math.max(0, Number(first(params.salary)) || 0),
    days: Math.max(0, Number(first(params.days)) || 0),
    featured: first(params.featured) === '1',
    sort: sort === 'salary' || sort === 'deadline' ? sort : 'newest',
    page: Math.max(1, Number(first(params.page)) || 1),
  };
}

export function filtersToQuery(f: JobFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.category) p.set('category', f.category);
  if (f.district) p.set('district', f.district);
  if (f.types.length) p.set('type', f.types.join(','));
  if (f.modes.length) p.set('mode', f.modes.join(','));
  if (f.levels.length) p.set('level', f.levels.join(','));
  if (f.minSalary) p.set('salary', String(f.minSalary));
  if (f.days) p.set('days', String(f.days));
  if (f.featured) p.set('featured', '1');
  if (f.sort !== 'newest') p.set('sort', f.sort);
  if (f.page > 1) p.set('page', String(f.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

export function countActive(f: JobFilters): number {
  return (
    (f.q ? 1 : 0) +
    (f.category ? 1 : 0) +
    (f.district ? 1 : 0) +
    f.types.length +
    f.modes.length +
    f.levels.length +
    (f.minSalary ? 1 : 0) +
    (f.days ? 1 : 0) +
    (f.featured ? 1 : 0)
  );
}

/** Keyword search runs across all three languages, so "nurse", "හෙද" and "தாதி" find the same job. */
export function filterJobs(jobs: Job[], companies: Company[], categories: Category[], f: JobFilters, now = Date.now()): Job[] {
  const company = new Map(companies.map((c) => [c.id, c]));
  const category = new Map(categories.map((c) => [c.id, c]));
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);

  const result = jobs.filter((job) => {
    if (f.category && job.categoryId !== f.category) return false;
    if (f.district && job.districtId !== f.district) return false;
    if (f.types.length && !f.types.includes(job.type)) return false;
    if (f.modes.length && !f.modes.includes(job.mode)) return false;
    if (f.levels.length && !f.levels.includes(job.level)) return false;
    if (f.minSalary && job.salaryMax < f.minSalary) return false;
    if (f.featured && !job.featured) return false;
    if (f.days && now - new Date(job.postedAt).getTime() > f.days * 86_400_000) return false;
    if (words.length) {
      const cat = category.get(job.categoryId);
      const haystack = [
        job.title.en,
        job.title.si,
        job.title.ta,
        company.get(job.companyId)?.name,
        cat?.name.en,
        cat?.name.si,
        cat?.name.ta,
        job.mode,
        job.type,
        ...job.skills,
      ]
        .join(' ')
        .toLowerCase();
      if (!words.every((w) => haystack.includes(w))) return false;
    }
    return true;
  });

  return result.sort((a, b) => {
    if (f.sort === 'salary') return b.salaryMax - a.salaryMax;
    if (f.sort === 'deadline') return a.deadline.localeCompare(b.deadline);
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.postedAt.localeCompare(a.postedAt);
  });
}
