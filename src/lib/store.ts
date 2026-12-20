/**
 * The demo "backend". One zustand store, seeded with sample data and saved to
 * localStorage so every create / update / delete survives a refresh and is
 * visible across the three portals.
 *
 * To connect a real API later, keep the action names and swap their bodies
 * for fetch calls: no page needs to change.
 */
import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createSeed, DEMO_ACCOUNTS, seedDay } from '@/data/seed';
import type {
  AccountStatus,
  ActivityKind,
  Application,
  AppStatus,
  Category,
  Company,
  CompanyStatus,
  DB,
  Job,
  JobAlert,
  JobStatus,
  NoticeKind,
  Plan,
  Role,
  Settings,
  TeamMember,
  Transaction,
  User,
} from '@/data/types';
import { same } from '@/i18n/config';
import { slugify, uid } from './format';

const now = () => new Date().toISOString();

export interface RegisterInput {
  role: 'seeker' | 'employer';
  name: string;
  email: string;
  districtId: string;
  companyName?: string;
  categoryId?: string;
}

export type JobDraft = Omit<Job, 'id' | 'slug' | 'postedAt' | 'views' | 'status' | 'featured'> & { id?: string };

interface Actions {
  setHydrated: () => void;
  login: (email: string) => User | 'notFound' | 'suspended';
  loginAs: (role: Role) => User;
  logout: () => void;
  register: (input: RegisterInput) => User | 'duplicate';

  saveUser: (patch: Partial<User> & { id?: string }) => string;
  setUserStatus: (id: string, status: AccountStatus) => void;
  deleteUser: (id: string) => void;

  toggleSave: (jobId: string) => boolean;
  apply: (jobId: string, coverNote: string) => boolean;
  withdraw: (applicationId: string) => void;
  setAppStatus: (applicationId: string, status: AppStatus) => void;
  patchApp: (applicationId: string, patch: Partial<Pick<Application, 'rating' | 'note'>>) => void;

  saveJob: (draft: JobDraft, asAdmin?: boolean) => { ok: true; id: string; status: JobStatus } | { ok: false; reason: 'credits' };
  setJobStatus: (id: string, status: JobStatus) => void;
  setJobFeatured: (id: string, on: boolean, asAdmin?: boolean) => boolean;
  deleteJob: (id: string) => void;

  saveCompany: (patch: Partial<Company> & { id?: string }) => string;
  setCompanyStatus: (id: string, status: CompanyStatus) => void;
  verifyCompany: (id: string, verified: boolean) => void;
  deleteCompany: (id: string) => void;

  saveCategory: (category: Category, isNew: boolean) => boolean;
  deleteCategory: (id: string) => boolean;
  savePlan: (plan: Plan, isNew: boolean) => void;
  deletePlan: (id: string) => void;

  purchase: (companyId: string, planId: string, annual: boolean, method: 'card' | 'bank') => Transaction | null;
  refund: (transactionId: string) => void;

  saveAlert: (alert: Omit<JobAlert, 'id' | 'userId'> & { id?: string }) => void;
  deleteAlert: (id: string) => void;
  saveMember: (member: Omit<TeamMember, 'id'> & { id?: string }) => void;
  deleteMember: (id: string) => void;
  saveSettings: (patch: Partial<Settings>) => void;
  markRead: () => void;
  resetDemo: () => void;
}

export type Store = DB & { sessionId: string | null; hydrated: boolean } & Actions;

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const me = () => get().users.find((u) => u.id === get().sessionId) ?? null;

      const log = (kind: ActivityKind, target: string, actor?: string) =>
        set((s) => ({
          activity: [
            { id: uid('ac'), kind, target, actor: actor ?? me()?.name ?? 'System', createdAt: now() },
            ...s.activity,
          ].slice(0, 200),
        }));

      const notify = (userIds: string[], kind: NoticeKind, subject: string, status?: AppStatus) =>
        set((s) => ({
          notices: [
            ...userIds.map((userId) => ({ id: uid('n'), userId, kind, subject, status, createdAt: now(), read: false })),
            ...s.notices,
          ].slice(0, 300),
        }));

      const admins = () => get().users.filter((u) => u.role === 'admin').map((u) => u.id);

      return {
        ...createSeed(),
        sessionId: null,
        hydrated: false,
        setHydrated: () => set({ hydrated: true }),

        /* ------------------------------------------------------------ session */
        login: (email) => {
          const user = get().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
          if (!user) return 'notFound';
          if (user.status === 'suspended') return 'suspended';
          set((s) => ({
            sessionId: user.id,
            users: s.users.map((u) => (u.id === user.id ? { ...u, lastActive: now() } : u)),
          }));
          return user;
        },
        loginAs: (role) => {
          let user = get().users.find((u) => u.id === DEMO_ACCOUNTS[role]);
          if (!user || user.status !== 'active') {
            // the demo account was deleted or suspended while testing: restore the sample data
            set({ ...createSeed() });
            user = get().users.find((u) => u.id === DEMO_ACCOUNTS[role])!;
          }
          set({ sessionId: user.id });
          return user;
        },
        logout: () => set({ sessionId: null }),
        register: (input) => {
          const email = input.email.trim().toLowerCase();
          if (get().users.some((u) => u.email.toLowerCase() === email)) return 'duplicate';
          const id = uid(input.role === 'seeker' ? 's' : 'e');
          const companyId = input.role === 'employer' ? uid('c') : undefined;
          const user: User = {
            id,
            role: input.role,
            name: input.name.trim(),
            email,
            phone: '',
            districtId: input.districtId,
            status: 'active',
            createdAt: now(),
            lastActive: now(),
            companyId,
            ...(input.role === 'seeker'
              ? { headline: '', about: '', skills: [], experience: [], education: [], openToWork: true, profileViews: 0 }
              : {}),
          };
          set((s) => ({ users: [user, ...s.users], sessionId: id }));
          if (companyId) {
            const name = input.companyName?.trim() || `${user.name} & Co`;
            const company: Company = {
              id: companyId,
              slug: `${slugify(name)}-${companyId.slice(-4)}`,
              name,
              tagline: same(''),
              categoryId: input.categoryId || get().categories[0]?.id || 'it',
              districtId: input.districtId,
              size: '1-10',
              founded: new Date().getFullYear(),
              website: '',
              color: '#5b3df5',
              cover: 3184356,
              verified: false,
              status: 'pending',
              planId: null,
              credits: 0,
              featuredCredits: 0,
              ownerId: id,
              createdAt: now(),
            };
            set((s) => ({
              companies: [company, ...s.companies],
              team: [{ id: uid('tm'), companyId, name: user.name, email, role: 'owner' }, ...s.team],
            }));
            notify(admins(), 'companyPending', companyId);
            log('companyCreated', name, user.name);
          }
          notify([id], 'welcome', '');
          log('userRegistered', user.name, user.name);
          return user;
        },

        /* -------------------------------------------------------------- users */
        saveUser: (patch) => {
          if (patch.id && get().users.some((u) => u.id === patch.id)) {
            set((s) => ({ users: s.users.map((u) => (u.id === patch.id ? { ...u, ...patch } : u)) }));
            if (me()?.role === 'admin' && patch.id !== me()?.id) log('userUpdated', patch.name ?? patch.id);
            return patch.id;
          }
          const id = uid(patch.role === 'employer' ? 'e' : patch.role === 'admin' ? 'a' : 's');
          const user: User = {
            role: 'seeker',
            name: '',
            email: '',
            phone: '',
            districtId: 'colombo',
            status: 'active',
            createdAt: now(),
            lastActive: now(),
            skills: [],
            experience: [],
            education: [],
            ...patch,
            id,
          };
          set((s) => ({ users: [user, ...s.users] }));
          log('userRegistered', user.name);
          return id;
        },
        setUserStatus: (id, status) => {
          const user = get().users.find((u) => u.id === id);
          if (!user) return;
          set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, status } : u)) }));
          log(status === 'suspended' ? 'userSuspended' : 'userActivated', user.name);
        },
        deleteUser: (id) => {
          const user = get().users.find((u) => u.id === id);
          if (!user) return;
          set((s) => ({
            users: s.users.filter((u) => u.id !== id),
            applications: s.applications.filter((a) => a.userId !== id),
            saved: s.saved.filter((x) => x.userId !== id),
            alerts: s.alerts.filter((x) => x.userId !== id),
            notices: s.notices.filter((x) => x.userId !== id),
            sessionId: s.sessionId === id ? null : s.sessionId,
          }));
          log('userDeleted', user.name);
        },

        /* ------------------------------------------------------- seeker flows */
        toggleSave: (jobId) => {
          const user = me();
          if (!user) return false;
          const exists = get().saved.some((x) => x.userId === user.id && x.jobId === jobId);
          set((s) => ({
            saved: exists
              ? s.saved.filter((x) => !(x.userId === user.id && x.jobId === jobId))
              : [{ userId: user.id, jobId }, ...s.saved],
          }));
          return !exists;
        },
        apply: (jobId, coverNote) => {
          const user = me();
          const job = get().jobs.find((j) => j.id === jobId);
          if (!user || user.role !== 'seeker' || !job) return false;
          if (get().applications.some((a) => a.userId === user.id && a.jobId === jobId)) return false;
          const application: Application = {
            id: uid('ap'),
            jobId,
            userId: user.id,
            status: 'applied',
            appliedAt: now(),
            coverNote,
            rating: 0,
            note: '',
          };
          set((s) => ({ applications: [application, ...s.applications] }));
          const owner = get().companies.find((c) => c.id === job.companyId)?.ownerId;
          notify([user.id], 'applicationSent', jobId);
          if (owner) notify([owner], 'newApplicant', jobId);
          log('applicationSent', job.title.en, user.name);
          return true;
        },
        withdraw: (applicationId) =>
          set((s) => ({ applications: s.applications.filter((a) => a.id !== applicationId) })),
        setAppStatus: (applicationId, status) => {
          const application = get().applications.find((a) => a.id === applicationId);
          if (!application || application.status === status) return;
          set((s) => ({
            applications: s.applications.map((a) => (a.id === applicationId ? { ...a, status } : a)),
          }));
          notify([application.userId], 'statusChanged', application.jobId, status);
        },
        patchApp: (applicationId, patch) =>
          set((s) => ({
            applications: s.applications.map((a) => (a.id === applicationId ? { ...a, ...patch } : a)),
          })),

        /* --------------------------------------------------------------- jobs */
        saveJob: (draft, asAdmin = false) => {
          const existing = draft.id ? get().jobs.find((j) => j.id === draft.id) : undefined;
          if (existing) {
            set((s) => ({ jobs: s.jobs.map((j) => (j.id === existing.id ? { ...j, ...draft, id: j.id } : j)) }));
            log('jobUpdated', draft.title.en);
            return { ok: true, id: existing.id, status: existing.status };
          }
          const company = get().companies.find((c) => c.id === draft.companyId);
          if (!asAdmin) {
            if (!company || company.credits < 1) return { ok: false, reason: 'credits' };
            set((s) => ({
              companies: s.companies.map((c) => (c.id === company.id ? { ...c, credits: c.credits - 1 } : c)),
            }));
          }
          const id = uid('j');
          const status: JobStatus = asAdmin || !get().settings.requireJobApproval ? 'active' : 'pending';
          const job: Job = {
            ...draft,
            id,
            slug: `${slugify(draft.title.en)}-${id.slice(-5)}`,
            postedAt: now(),
            views: 0,
            status,
            featured: false,
          };
          set((s) => ({ jobs: [job, ...s.jobs] }));
          if (status === 'pending') notify(admins(), 'jobPending', id);
          log('jobPosted', draft.title.en);
          return { ok: true, id, status };
        },
        setJobStatus: (id, status) => {
          const job = get().jobs.find((j) => j.id === id);
          if (!job) return;
          const wasPending = job.status === 'pending';
          set((s) => ({
            jobs: s.jobs.map((j) =>
              j.id === id ? { ...j, status, postedAt: wasPending && status === 'active' ? now() : j.postedAt } : j,
            ),
          }));
          const owner = get().companies.find((c) => c.id === job.companyId)?.ownerId;
          if (wasPending && status === 'active') {
            if (owner) notify([owner], 'jobApproved', id);
            log('jobApproved', job.title.en);
          } else if (status === 'rejected') {
            if (owner) notify([owner], 'jobRejected', id);
            log('jobRejected', job.title.en);
          } else {
            log('jobUpdated', job.title.en);
          }
        },
        setJobFeatured: (id, on, asAdmin = false) => {
          const job = get().jobs.find((j) => j.id === id);
          if (!job) return false;
          if (on && !asAdmin) {
            const company = get().companies.find((c) => c.id === job.companyId);
            if (!company || company.featuredCredits < 1) return false;
            set((s) => ({
              companies: s.companies.map((c) =>
                c.id === company.id ? { ...c, featuredCredits: c.featuredCredits - 1 } : c,
              ),
            }));
          }
          set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, featured: on } : j)) }));
          return true;
        },
        deleteJob: (id) => {
          const job = get().jobs.find((j) => j.id === id);
          if (!job) return;
          set((s) => ({
            jobs: s.jobs.filter((j) => j.id !== id),
            applications: s.applications.filter((a) => a.jobId !== id),
            saved: s.saved.filter((x) => x.jobId !== id),
          }));
          log('jobDeleted', job.title.en);
        },

        /* ---------------------------------------------------------- companies */
        saveCompany: (patch) => {
          if (patch.id && get().companies.some((c) => c.id === patch.id)) {
            set((s) => ({ companies: s.companies.map((c) => (c.id === patch.id ? { ...c, ...patch } : c)) }));
            log('companyUpdated', patch.name ?? patch.id);
            return patch.id;
          }
          const id = uid('c');
          const name = patch.name?.trim() || 'New company';
          const company: Company = {
            slug: `${slugify(name)}-${id.slice(-4)}`,
            tagline: same(''),
            categoryId: get().categories[0]?.id ?? 'it',
            districtId: 'colombo',
            size: '11-50',
            founded: new Date().getFullYear(),
            website: '',
            color: '#5b3df5',
            cover: 3184356,
            verified: false,
            status: 'active',
            planId: null,
            credits: 0,
            featuredCredits: 0,
            ownerId: '',
            createdAt: now(),
            ...patch,
            name,
            id,
          };
          set((s) => ({ companies: [company, ...s.companies] }));
          log('companyCreated', name);
          return id;
        },
        setCompanyStatus: (id, status) => {
          const company = get().companies.find((c) => c.id === id);
          if (!company) return;
          set((s) => ({ companies: s.companies.map((c) => (c.id === id ? { ...c, status } : c)) }));
          log(status === 'suspended' ? 'companySuspended' : 'companyUpdated', company.name);
        },
        verifyCompany: (id, verified) => {
          const company = get().companies.find((c) => c.id === id);
          if (!company) return;
          set((s) => ({
            companies: s.companies.map((c) =>
              c.id === id ? { ...c, verified, status: verified && c.status === 'pending' ? 'active' : c.status } : c,
            ),
          }));
          log(verified ? 'companyVerified' : 'companyUpdated', company.name);
        },
        deleteCompany: (id) => {
          const company = get().companies.find((c) => c.id === id);
          if (!company) return;
          const jobIds = new Set(get().jobs.filter((j) => j.companyId === id).map((j) => j.id));
          set((s) => ({
            companies: s.companies.filter((c) => c.id !== id),
            jobs: s.jobs.filter((j) => j.companyId !== id),
            applications: s.applications.filter((a) => !jobIds.has(a.jobId)),
            saved: s.saved.filter((x) => !jobIds.has(x.jobId)),
            team: s.team.filter((t) => t.companyId !== id),
            users: s.users.map((u) => (u.companyId === id ? { ...u, companyId: undefined } : u)),
          }));
          log('companyDeleted', company.name);
        },

        /* ------------------------------------------------- categories & plans */
        saveCategory: (category, isNew) => {
          if (isNew && get().categories.some((c) => c.id === category.id)) return false;
          set((s) => ({
            categories: isNew
              ? [...s.categories, category]
              : s.categories.map((c) => (c.id === category.id ? category : c)),
          }));
          log('categorySaved', category.name.en);
          return true;
        },
        deleteCategory: (id) => {
          if (get().jobs.some((j) => j.categoryId === id)) return false;
          const category = get().categories.find((c) => c.id === id);
          set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }));
          if (category) log('categoryDeleted', category.name.en);
          return true;
        },
        savePlan: (plan, isNew) => {
          set((s) => ({ plans: isNew ? [...s.plans, plan] : s.plans.map((p) => (p.id === plan.id ? plan : p)) }));
          log('planSaved', plan.name.en);
        },
        deletePlan: (id) => {
          const plan = get().plans.find((p) => p.id === id);
          set((s) => ({ plans: s.plans.filter((p) => p.id !== id) }));
          if (plan) log('planDeleted', plan.name.en);
        },

        /* ----------------------------------------------------------- payments */
        purchase: (companyId, planId, annual, method) => {
          const plan = get().plans.find((p) => p.id === planId);
          const company = get().companies.find((c) => c.id === companyId);
          if (!plan || !company) return null;
          const yearly = annual && plan.billing === 'month';
          const months = yearly ? 12 : 1;
          const transaction: Transaction = {
            id: uid('tx'),
            invoice: `PLM-${2400 + get().transactions.length}`,
            companyId,
            planId,
            amount: yearly ? Math.round(plan.price * 12 * 0.8) : plan.price,
            status: 'paid',
            method,
            annual: yearly,
            createdAt: now(),
          };
          set((s) => ({
            transactions: [transaction, ...s.transactions],
            companies: s.companies.map((c) =>
              c.id === companyId
                ? {
                    ...c,
                    planId,
                    credits: c.credits + plan.posts * months,
                    featuredCredits: c.featuredCredits + plan.featured * months,
                  }
                : c,
            ),
          }));
          notify([company.ownerId].filter(Boolean), 'paymentReceived', transaction.invoice);
          log('paymentReceived', transaction.invoice, company.name);
          return transaction;
        },
        refund: (transactionId) => {
          const transaction = get().transactions.find((t) => t.id === transactionId);
          if (!transaction || transaction.status !== 'paid') return;
          set((s) => ({
            transactions: s.transactions.map((t) => (t.id === transactionId ? { ...t, status: 'refunded' } : t)),
          }));
          log('paymentRefunded', transaction.invoice);
        },

        /* --------------------------------------------------------------- misc */
        saveAlert: (alert) => {
          const user = me();
          if (!user) return;
          set((s) => ({
            alerts: alert.id
              ? s.alerts.map((a) => (a.id === alert.id ? { ...a, ...alert, id: a.id } : a))
              : [{ ...alert, id: uid('al'), userId: user.id }, ...s.alerts],
          }));
        },
        deleteAlert: (id) => set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) })),
        saveMember: (member) =>
          set((s) => ({
            team: member.id
              ? s.team.map((t) => (t.id === member.id ? { ...t, ...member, id: t.id } : t))
              : [...s.team, { ...member, id: uid('tm') }],
          })),
        deleteMember: (id) => set((s) => ({ team: s.team.filter((t) => t.id !== id) })),
        saveSettings: (patch) => {
          set((s) => ({ settings: { ...s.settings, ...patch } }));
          log('settingsUpdated', '');
        },
        markRead: () => {
          const id = get().sessionId;
          set((s) => ({ notices: s.notices.map((n) => (n.userId === id ? { ...n, read: true } : n)) }));
        },
        resetDemo: () => set({ ...createSeed() }),
      };
    },
    {
      name: 'paalam-demo',
      version: 3,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ hydrated: _hydrated, ...rest }) =>
        Object.fromEntries(Object.entries(rest).filter(([, value]) => typeof value !== 'function')),
      // A new release or a week-old browser copy starts again from fresh sample data.
      migrate: () => ({ ...createSeed(), sessionId: null }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<Store> | undefined;
        if (!saved || typeof saved.seedDay !== 'number' || seedDay - saved.seedDay > 7) return current;
        return { ...current, ...saved };
      },
    },
  ),
);

/* --------------------------------------------------------------------- hooks */

export function useMe(): User | null {
  const id = useStore((s) => s.sessionId);
  const users = useStore((s) => s.users);
  return useMemo(() => users.find((u) => u.id === id) ?? null, [users, id]);
}

export function useMyCompany(): Company | null {
  const me = useMe();
  const companies = useStore((s) => s.companies);
  return useMemo(() => companies.find((c) => c.id === me?.companyId) ?? null, [companies, me?.companyId]);
}

/** Jobs that the public can see: live listings from companies in good standing. */
export function usePublicJobs(): Job[] {
  const jobs = useStore((s) => s.jobs);
  const companies = useStore((s) => s.companies);
  return useMemo(() => {
    const ok = new Set(companies.filter((c) => c.status !== 'suspended').map((c) => c.id));
    return jobs.filter((j) => j.status === 'active' && ok.has(j.companyId));
  }, [jobs, companies]);
}
