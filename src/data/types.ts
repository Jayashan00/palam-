import type { L } from '@/i18n/config';

export type Role = 'seeker' | 'employer' | 'admin';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type WorkMode = 'onsite' | 'hybrid' | 'remote';
export type Level = 'entry' | 'mid' | 'senior' | 'lead';
export type JobStatus = 'active' | 'pending' | 'paused' | 'closed' | 'rejected';
export type AppStatus = 'applied' | 'shortlisted' | 'interview' | 'offered' | 'rejected';
export type AccountStatus = 'active' | 'suspended';
export type CompanyStatus = 'active' | 'pending' | 'suspended';
export type TxStatus = 'paid' | 'refunded' | 'failed';
export type Frequency = 'instant' | 'daily' | 'weekly';
export type TeamRole = 'owner' | 'recruiter' | 'viewer';
export type CompanySize = '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1000+';

export interface Category {
  id: string;
  name: L;
  short: L;
  icon: string;
  image: number;
}

export interface District {
  id: string;
  name: L;
}

export interface Company {
  id: string;
  slug: string;
  name: string;
  tagline: L;
  about?: L;
  categoryId: string;
  districtId: string;
  size: CompanySize;
  founded: number;
  website: string;
  color: string;
  cover: number;
  verified: boolean;
  status: CompanyStatus;
  planId: string | null;
  credits: number;
  featuredCredits: number;
  ownerId: string;
  createdAt: string;
}

export interface JobText {
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

export interface Job {
  id: string;
  slug: string;
  title: L;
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
  postedAt: string;
  deadline: string;
  status: JobStatus;
  featured: boolean;
  urgent: boolean;
  views: number;
  /** Text typed by an employer. Seed jobs leave this empty and use the trilingual templates. */
  custom?: JobText;
}

export interface Experience {
  id: string;
  title: string;
  company: string;
  from: string;
  to: string;
  note: string;
}

export interface Education {
  id: string;
  school: string;
  qualification: string;
  year: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  avatar?: number;
  districtId: string;
  status: AccountStatus;
  createdAt: string;
  lastActive: string;
  companyId?: string;
  headline?: string;
  about?: string;
  skills?: string[];
  experience?: Experience[];
  education?: Education[];
  cvName?: string;
  expectedSalary?: number;
  openToWork?: boolean;
  profileViews?: number;
}

export interface Application {
  id: string;
  jobId: string;
  userId: string;
  status: AppStatus;
  appliedAt: string;
  coverNote: string;
  rating: number;
  note: string;
}

export interface Plan {
  id: string;
  name: L;
  blurb: L;
  price: number;
  billing: 'post' | 'month';
  posts: number;
  featured: number;
  seats: number;
  days: number;
  tracking: boolean;
  analytics: boolean;
  prioritySupport: boolean;
  popular: boolean;
  active: boolean;
}

export interface Transaction {
  id: string;
  invoice: string;
  companyId: string;
  planId: string;
  amount: number;
  status: TxStatus;
  method: 'card' | 'bank';
  annual: boolean;
  createdAt: string;
}

export interface SavedJob {
  userId: string;
  jobId: string;
}

export interface JobAlert {
  id: string;
  userId: string;
  keyword: string;
  categoryId: string;
  districtId: string;
  frequency: Frequency;
  active: boolean;
}

export type NoticeKind =
  | 'welcome'
  | 'applicationSent'
  | 'statusChanged'
  | 'newApplicant'
  | 'jobApproved'
  | 'jobRejected'
  | 'jobPending'
  | 'paymentReceived'
  | 'companyPending';

export interface Notice {
  id: string;
  userId: string;
  kind: NoticeKind;
  subject: string;
  status?: AppStatus;
  createdAt: string;
  read: boolean;
}

export type ActivityKind =
  | 'userRegistered'
  | 'userUpdated'
  | 'userSuspended'
  | 'userActivated'
  | 'userDeleted'
  | 'companyCreated'
  | 'companyVerified'
  | 'companyUpdated'
  | 'companySuspended'
  | 'companyDeleted'
  | 'jobPosted'
  | 'jobUpdated'
  | 'jobApproved'
  | 'jobRejected'
  | 'jobDeleted'
  | 'paymentReceived'
  | 'paymentRefunded'
  | 'planSaved'
  | 'planDeleted'
  | 'categorySaved'
  | 'categoryDeleted'
  | 'settingsUpdated'
  | 'applicationSent';

export interface Activity {
  id: string;
  kind: ActivityKind;
  actor: string;
  target: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  companyId: string;
  name: string;
  email: string;
  role: TeamRole;
}

export interface Settings {
  announcementOn: boolean;
  announcement: L;
  requireJobApproval: boolean;
  allowRegistration: boolean;
  supportEmail: string;
}

export interface DB {
  seedDay: number;
  users: User[];
  companies: Company[];
  jobs: Job[];
  applications: Application[];
  categories: Category[];
  plans: Plan[];
  transactions: Transaction[];
  saved: SavedJob[];
  alerts: JobAlert[];
  notices: Notice[];
  activity: Activity[];
  team: TeamMember[];
  settings: Settings;
}
