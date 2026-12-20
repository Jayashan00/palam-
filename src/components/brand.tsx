'use client';

import {
  Briefcase,
  Code,
  ConciergeBell,
  GraduationCap,
  HardHat,
  Headset,
  HeartPulse,
  Landmark,
  Megaphone,
  Palette,
  Shirt,
  Sprout,
  Truck,
  type LucideIcon,
} from 'lucide-react';
import { site } from '@/lib/config';
import { cn } from '@/lib/cn';
import { dateText, initials, timeAgo } from '@/lib/format';
import type { Company } from '@/data/types';
import { useI18n } from './i18n';
import { Photo } from './photo';

/** The arch: one span of the bridge. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path d="M7.5 25.5v-9.2a8.5 8.5 0 0 1 17 0v9.2h-5.2v-9.2a3.3 3.3 0 0 0-6.6 0v9.2z" fill="var(--accent-ink)" />
    </svg>
  );
}

export function Logo({ className, trilingual = false }: { className?: string; trilingual?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="flex flex-col">
        <span className="wordmark text-[1.4rem]">{site.name}</span>
        {trilingual && (
          <span className="mt-1.5 text-[13px] leading-none font-medium opacity-70" lang="mul">
            {site.nameSi}&ensp;{site.nameTa}
          </span>
        )}
      </span>
    </span>
  );
}

export const categoryIcons: Record<string, LucideIcon> = {
  code: Code,
  hotel: ConciergeBell,
  health: HeartPulse,
  build: HardHat,
  apparel: Shirt,
  finance: Landmark,
  education: GraduationCap,
  sales: Megaphone,
  logistics: Truck,
  support: Headset,
  design: Palette,
  agri: Sprout,
  other: Briefcase,
};

export function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = categoryIcons[icon] ?? Briefcase;
  return <Icon aria-hidden className={className} />;
}

/** Company "logo": a monogram tile in the company's own colour. */
export function CompanyMark({
  company,
  size = 48,
  className,
}: {
  company: Pick<Company, 'name' | 'color'> | undefined;
  size?: number;
  className?: string;
}) {
  const name = company?.name ?? '?';
  return (
    <span
      aria-hidden
      className={cn('wordmark inline-grid shrink-0 place-items-center text-white', className)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: company?.color ?? 'var(--brand)',
        fontSize: size * 0.4,
      }}
    >
      {initials(name.replace(/&/g, ''))}
    </span>
  );
}

export function Avatar({
  name,
  photo,
  size = 40,
  className,
}: {
  name: string;
  photo?: number;
  size?: number;
  className?: string;
}) {
  if (photo) {
    return (
      <Photo
        id={photo}
        alt=""
        ratio={1}
        sizes={`${size * 2}px`}
        className={cn('shrink-0 rounded-full', className)}
        imgClassName="rounded-full"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn('inline-grid shrink-0 place-items-center rounded-full bg-brand-soft font-semibold text-brand-strong', className)}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials(name)}
    </span>
  );
}

/** Relative time. Rendered on both sides; the browser's clock wins after hydration. */
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const { locale } = useI18n();
  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {timeAgo(iso, locale)}
    </time>
  );
}

export function DateText({ iso, className, year = true }: { iso: string; className?: string; year?: boolean }) {
  const { locale } = useI18n();
  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {dateText(iso, locale, year)}
    </time>
  );
}
