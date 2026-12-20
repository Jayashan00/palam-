/**
 * Original flat-style characters, drawn in SVG.
 * One parametric bust (skin, hair, outfit, headwear) gives every job field its
 * own professional without shipping a single image file. To add a person,
 * add a look to `people` below.
 */
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type HairStyle = 'short' | 'side' | 'bun' | 'long' | 'curly' | 'hijab';
type Outfit = 'blazer' | 'shirt' | 'scrubs' | 'chef' | 'hivis' | 'tee' | 'saree';
type Wear =
  | 'hardhat'
  | 'toque'
  | 'headset'
  | 'glasses'
  | 'helmet'
  | 'sunhat'
  | 'bindi'
  | 'earrings'
  | 'tape'
  | 'badge'
  | 'beard'
  | 'moustache'
  | 'tie';

export interface Look {
  skin: string;
  hair: string;
  style: HairStyle;
  outfit: Outfit;
  /** main outfit colour */
  color: string;
  /** tie, drape, hijab, helmet or hat band */
  color2?: string;
  wear?: Wear[];
}

const INK = '#231d52';
const SHADE = 'rgba(20,12,60,0.16)';
const LIGHT = 'rgba(255,255,255,0.38)';

export const people = {
  it: { skin: '#c68b5b', hair: '#1f1a33', style: 'side', outfit: 'tee', color: '#19b8a6', color2: '#ffc531', wear: ['glasses', 'badge'] },
  hospitality: { skin: '#a96c3e', hair: '#1f1a33', style: 'short', outfit: 'chef', color: '#ff6b4a', wear: ['toque', 'moustache'] },
  healthcare: { skin: '#d39c6e', hair: '#2b1b16', style: 'bun', outfit: 'scrubs', color: '#2fb6c9', wear: ['earrings'] },
  engineering: { skin: '#b6784b', hair: '#1f1a33', style: 'short', outfit: 'hivis', color: '#3d4c7a', wear: ['hardhat', 'beard'] },
  apparel: { skin: '#c68b5b', hair: '#1f1a33', style: 'bun', outfit: 'shirt', color: '#f06a9b', wear: ['tape', 'bindi', 'earrings'] },
  finance: { skin: '#8f5b36', hair: '#17131f', style: 'short', outfit: 'blazer', color: '#2b2e6e', color2: '#ff9a2e', wear: ['glasses', 'tie'] },
  education: { skin: '#d6a276', hair: '#1f1a33', style: 'hijab', outfit: 'blazer', color: '#3b3f8f', color2: '#8f7bff', wear: ['glasses'] },
  sales: { skin: '#c68b5b', hair: '#2b1b16', style: 'long', outfit: 'blazer', color: '#e5484d', wear: ['earrings'] },
  logistics: { skin: '#a96c3e', hair: '#1f1a33', style: 'short', outfit: 'tee', color: '#ffb020', color2: '#e5484d', wear: ['helmet'] },
  support: { skin: '#d39c6e', hair: '#1f1a33', style: 'long', outfit: 'shirt', color: '#6c8cff', wear: ['headset', 'bindi'] },
  design: { skin: '#8f5b36', hair: '#17131f', style: 'curly', outfit: 'tee', color: '#ff5d8f', wear: ['earrings'] },
  agriculture: { skin: '#b6784b', hair: '#1f1a33', style: 'short', outfit: 'shirt', color: '#3fa866', color2: '#2e7d4f', wear: ['sunhat'] },
  manager: { skin: '#c68b5b', hair: '#1f1a33', style: 'bun', outfit: 'saree', color: '#1f9d8f', color2: '#7c5cff', wear: ['bindi', 'earrings'] },
  other: { skin: '#b6784b', hair: '#1f1a33', style: 'side', outfit: 'shirt', color: '#7c5cff', wear: [] },
} satisfies Record<string, Look>;

/** Arch and bubble backdrops: [light, strong]. */
export const tints: [string, string][] = [
  ['#ffd98a', '#ff9a2e'],
  ['#d3c9ff', '#8f7bff'],
  ['#a5eedf', '#2fc4b0'],
  ['#ffc4d6', '#ff7aa5'],
  ['#bcd7ff', '#5c97ff'],
  ['#ffd0b5', '#ff8552'],
];
const tintIndex: Record<string, number> = {
  it: 0,
  hospitality: 1,
  healthcare: 3,
  engineering: 4,
  apparel: 2,
  finance: 5,
  education: 2,
  sales: 4,
  logistics: 1,
  support: 5,
  design: 0,
  agriculture: 3,
  manager: 0,
  other: 2,
};
export const tintFor = (id: string) => tints[tintIndex[id] ?? 2];

export type PersonId = keyof typeof people;
export const lookFor = (id: string): Look => (people as Record<string, Look>)[id] ?? people.other;

export function Person({ look, className, label }: { look: Look; className?: string; label?: string }) {
  const { skin, hair, style, outfit, color, color2 } = look;
  const wear = new Set<Wear>(look.wear ?? []);
  const vNeck = outfit === 'blazer' || outfit === 'shirt' || outfit === 'saree';
  const deepV = outfit === 'scrubs';

  const torso = deepV
    ? 'M20 230c0-48 26-70 62-79l18 27 18-27c36 9 62 31 62 79z'
    : vNeck
      ? 'M20 230c0-48 26-70 62-79l18 14 18-14c36 9 62 31 62 79z'
      : 'M20 230c0-48 26-70 62-79 6 12 30 12 36 0 36 9 62 31 62 79z';

  let details: ReactNode = null;
  if (outfit === 'blazer') {
    details = (
      <>
        <path d="M82 151l18 46 18-46-18 14z" fill="#fff" />
        {wear.has('tie') && <path d="M96.500 166h7l-1.200 6 3.700 19-6 8-6-8 3.700-19z" fill={color2 ?? '#ff9a2e'} />}
        <path d="M82 151l-13 17 12 5-6 7 25 17z" fill={SHADE} />
        <path d="M118 151l13 17-12 5 6 7-25 17z" fill={SHADE} />
        <path d="M100 197v33" stroke={SHADE} strokeWidth="2.500" />
      </>
    );
  } else if (outfit === 'shirt') {
    details = (
      <>
        <path d="M82 151l18 14-11 13-15-19z" fill={LIGHT} />
        <path d="M118 151l-18 14 11 13 15-19z" fill={LIGHT} />
        <path d="M100 166v64" stroke={SHADE} strokeWidth="2.500" />
        <circle cx="100" cy="188" r="2.300" fill={SHADE} />
        <circle cx="100" cy="208" r="2.300" fill={SHADE} />
      </>
    );
  } else if (outfit === 'scrubs') {
    details = (
      <>
        <path d="M82 151l18 27 18-27" fill="none" stroke={SHADE} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="120" y="196" width="24" height="18" rx="3" fill="none" stroke={SHADE} strokeWidth="2.500" />
        <path d="M85 154c-11 26 1 44 15 51 14-7 26-25 15-51" fill="none" stroke={INK} strokeWidth="3.600" strokeLinecap="round" />
        <path d="M100 205v7" stroke={INK} strokeWidth="3.600" strokeLinecap="round" />
        <circle cx="100" cy="218" r="7" fill="#d6dbec" stroke={INK} strokeWidth="2.600" />
      </>
    );
  } else if (outfit === 'chef') {
    details = (
      <>
        <path d="M112 172v58" stroke="rgba(31,20,112,0.16)" strokeWidth="2.500" />
        {[188, 206, 224].map((y) => (
          <g key={y} fill="#cfcbe6">
            <circle cx="92" cy={y} r="3" />
            <circle cx="104" cy={y} r="3" />
          </g>
        ))}
        <path d="M83 151c6 12 28 12 34 0l5 9c-9 12-35 12-44 0z" fill={color} />
        <path d="M94 166l6 15 6-15z" fill={color} />
      </>
    );
  } else if (outfit === 'hivis') {
    details = (
      <>
        <path d="M56 162l27-10 7 9c-9 20-11 44-9 69H38c0-27 6-52 18-68z" fill="#ff7a1a" />
        <path d="M144 162l-27-10-7 9c9 20 11 44 9 69h43c0-27-6-52-18-68z" fill="#ff7a1a" />
        <path d="M40 206h42M118 206h42" stroke="#fff3bf" strokeWidth="8" />
        <path d="M84 153c5 10 27 10 32 0" fill="none" stroke={SHADE} strokeWidth="4" strokeLinecap="round" />
      </>
    );
  } else if (outfit === 'tee') {
    details = <path d="M83 152c6 12 28 12 34 0" fill="none" stroke={SHADE} strokeWidth="5" strokeLinecap="round" />;
  } else if (outfit === 'saree') {
    details = (
      <>
        <path d="M118 151c14 3 27 9 37 17L92 230H34c10-30 34-56 66-65z" fill={color2 ?? '#7c5cff'} />
        <path d="M153 169L92 230" stroke="#ffc531" strokeWidth="5" strokeLinecap="round" />
        <path d="M82 151l18 14" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  const hairFront: Record<HairStyle, ReactNode> = {
    short: <path d="M64 84c-4-34 14-50 38-50 22 0 40 16 34 50-2-14-8-24-20-28-14 6-34 6-44 0-5 6-7 16-8 28z" fill={hair} />,
    side: <path d="M64 86c-6-36 14-54 38-54 24 0 42 18 34 54-1-12-5-20-12-26-16 10-38 10-52-2-5 8-7 18-8 28z" fill={hair} />,
    bun: <path d="M64 88c-4-34 14-52 36-52s40 18 36 52c-4-16-14-30-36-32-22 2-32 16-36 32z" fill={hair} />,
    long: <path d="M64 88c-4-34 14-52 36-52s40 18 36 52c-4-16-14-30-36-32-22 2-32 16-36 32z" fill={hair} />,
    curly: (
      <g fill={hair}>
        <path d="M64 84c-4-34 14-50 38-50 22 0 40 16 34 50-2-14-8-24-20-28-14 6-34 6-44 0-5 6-7 16-8 28z" />
        <circle cx="72" cy="58" r="15" />
        <circle cx="89" cy="44" r="17" />
        <circle cx="111" cy="43" r="17" />
        <circle cx="128" cy="57" r="15" />
        <circle cx="64" cy="78" r="10" />
        <circle cx="136" cy="78" r="10" />
      </g>
    ),
    hijab: (
      <g fill={color2 ?? '#8f7bff'}>
        <path d="M64 88c-4-34 14-52 36-52s40 18 36 52c-4-18-16-30-36-30s-32 12-36 30z" />
        <path d="M66 96c0 24 15 38 34 38s34-14 34-38c6 30-6 52-34 54-28-2-40-24-34-54z" />
      </g>
    ),
  };

  return (
    <svg viewBox="0 0 200 230" className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {/* behind the head */}
      {style === 'long' && <path d="M56 88C52 42 80 26 100 26s48 16 44 62l4 62c1 9-7 14-15 11H67c-8 3-16-2-15-11z" fill={hair} />}
      {style === 'bun' && !wear.has('sunhat') && <circle cx="100" cy="29" r="17" fill={hair} />}
      {style === 'hijab' && <path d="M60 90C56 44 80 28 100 28s44 16 40 62c0 22 3 36 10 50H50c7-14 10-28 10-50z" fill={color2 ?? '#8f7bff'} />}

      {/* body */}
      <path d="M80 146h40v38H80z" fill={skin} />
      <path d={torso} fill={outfit === 'chef' ? '#fafaff' : color} />
      {style !== 'hijab' && (
        <>
          <path d="M86 118h28v30c0 9-28 9-28 0z" fill={skin} />
          <path d="M86 127c8 10 20 10 28 0v8c-8 9-20 9-28 0z" fill={SHADE} />
        </>
      )}
      {details}
      {style === 'hijab' && (
        <>
          <path d="M62 120c-3 16-10 28-20 36 14 22 34 30 58 30s44-8 58-30c-10-8-17-20-20-36z" fill={color2 ?? '#8f7bff'} />
          <path d="M70 150c10 14 20 20 30 20s20-6 30-20" fill="none" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {wear.has('tape') && <path d="M85 152c-7 28-3 54 3 78M115 152c7 28 3 54-3 78" fill="none" stroke="#ffc531" strokeWidth="7" strokeLinecap="round" />}
      {wear.has('badge') && (
        <>
          <path d="M87 153l13 44 13-44" fill="none" stroke={color2 ?? '#ffc531'} strokeWidth="3" strokeLinejoin="round" />
          <rect x="89" y="195" width="22" height="28" rx="4" fill="#fff" />
          <circle cx="100" cy="205" r="4" fill={color} />
          <path d="M94 215h12" stroke="#cfcbe6" strokeWidth="2.500" strokeLinecap="round" />
        </>
      )}

      {/* head */}
      {style !== 'hijab' && (
        <>
          <ellipse cx="66" cy="94" rx="6" ry="9" fill={skin} />
          <ellipse cx="134" cy="94" rx="6" ry="9" fill={skin} />
        </>
      )}
      <path d="M66 80c0-26 15-40 34-40s34 14 34 40v14c0 22-15 36-34 36s-34-14-34-36z" fill={skin} />
      {wear.has('beard') && <path d="M67 94c0 28 14 40 33 40s33-12 33-40c-4 13-10 19-19 19H86c-9 0-15-6-19-19z" fill={hair} />}

      {/* face */}
      <circle cx="78" cy="106" r="6.500" fill="#ff5d73" opacity="0.16" />
      <circle cx="122" cy="106" r="6.500" fill="#ff5d73" opacity="0.16" />
      <path d="M78 82q8-5 15-1M107 81q7-4 15 1" fill="none" stroke={hair} strokeWidth="2.800" strokeLinecap="round" />
      <ellipse cx="86" cy="93" rx="3.300" ry="4" fill={INK} />
      <ellipse cx="114" cy="93" rx="3.300" ry="4" fill={INK} />
      <circle cx="87.200" cy="91.500" r="1" fill="#fff" />
      <circle cx="115.200" cy="91.500" r="1" fill="#fff" />
      <path d="M100 97q-4 8 1 10" fill="none" stroke="rgba(20,12,60,0.24)" strokeWidth="2.200" strokeLinecap="round" />
      <path d="M88 109.500c4 9.500 20 9.500 24 0z" fill="#fff" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" />
      {wear.has('moustache') && <path d="M86 107c6-6 10-5 14-2 4-3 8-4 14 2-6 2-10 2-14 0-4 2-8 2-14 0z" fill={hair} />}
      {wear.has('bindi') && <circle cx="100" cy="74" r="2.600" fill="#d7263d" />}

      {/* hair in front of the face */}
      {hairFront[style]}
      {wear.has('earrings') && style !== 'hijab' && (
        <g fill="#ffc531">
          <circle cx="65" cy="106" r="3.200" />
          <circle cx="135" cy="106" r="3.200" />
        </g>
      )}

      {/* headwear and gear */}
      {wear.has('glasses') && (
        <>
          <g fill="rgba(255,255,255,0.22)" stroke={INK} strokeWidth="2.600">
            <rect x="74" y="83" width="22" height="19" rx="8" />
            <rect x="104" y="83" width="22" height="19" rx="8" />
          </g>
          <path d="M96 92h8M74 90l-7-2M126 90l7-2" stroke={INK} strokeWidth="2.600" strokeLinecap="round" />
        </>
      )}
      {wear.has('hardhat') && (
        <>
          <path d="M58 72c0-28 18-46 42-46s42 18 42 46z" fill="#ffc531" />
          <path d="M94 27h12v45H94z" fill="#f2a900" />
          <rect x="50" y="67" width="100" height="11" rx="5.500" fill="#f2a900" />
        </>
      )}
      {wear.has('toque') && (
        <g fill="#fff" stroke="#d9d4f2" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
          <circle cx="76" cy="40" r="18" />
          <circle cx="100" cy="30" r="22" />
          <circle cx="124" cy="40" r="18" />
          <path d="M66 44h68v26H66z" />
          <path d="M66 61h68v9H66z" fill="rgba(31,20,112,0.12)" stroke="none" />
        </g>
      )}
      {wear.has('helmet') && (
        <>
          <g transform="translate(0 -8)">
            <path d="M62 74c0-30 16-46 38-46s38 16 38 46z" fill={color2 ?? '#e5484d'} />
            <path d="M100 28v46" stroke={SHADE} strokeWidth="2.500" />
            <circle cx="100" cy="29" r="4" fill={color2 ?? '#e5484d'} />
            <path d="M54 72h92c5 0 7 4 5 8-32 9-70 9-102 0-2-4 0-8 5-8z" fill={color2 ?? '#e5484d'} />
            <path d="M54 72h92c5 0 7 4 5 8-32 9-70 9-102 0-2-4 0-8 5-8z" fill={SHADE} />
          </g>
        </>
      )}
      {wear.has('sunhat') && (
        <>
          <ellipse cx="100" cy="60" rx="62" ry="13" fill="#e9c27a" />
          <path d="M68 60c0-24 14-36 32-36s32 12 32 36z" fill="#f2d08f" />
          <path d="M68 52h64v8H68z" fill={color2 ?? '#2e7d4f'} />
        </>
      )}
      {wear.has('headset') && (
        <>
          <path d="M62 92C58 44 142 44 138 92" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <rect x="54" y="84" width="14" height="24" rx="6" fill={INK} />
          <rect x="132" y="84" width="14" height="24" rx="6" fill={INK} />
          <path d="M60 106c0 12 10 15 21 13" fill="none" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
          <circle cx="84" cy="118.500" r="4.200" fill={INK} />
        </>
      )}
    </svg>
  );
}

/** A character standing in a brand arch, head rising above it. */
export function ArchPerson({
  look,
  from,
  to,
  className,
  archClassName = 'h-[78%]',
}: {
  look: Look;
  from: string;
  to: string;
  className?: string;
  archClassName?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <div
        aria-hidden
        className={cn('arch absolute inset-x-0 bottom-0', archClassName)}
        style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
      />
      <Person look={look} className="relative block w-full" />
    </div>
  );
}

/** A character as a round portrait with a white ring. */
export function Bubble({ look, tint, className }: { look: Look; tint: [string, string]; className?: string }) {
  return (
    <div
      className={cn('aspect-square overflow-hidden rounded-full shadow-lift ring-4 ring-white', className)}
      style={{ background: `linear-gradient(160deg, ${tint[0]}, ${tint[1]})` }}
    >
      <Person look={look} className="block w-full translate-y-[7%]" />
    </div>
  );
}

/** A hand-drawn underline for the highlighted words in a headline. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 16" preserveAspectRatio="none" aria-hidden className={className}>
      <path d="M3 11c34-9 70-10 108-5s72 6 106-3" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" />
    </svg>
  );
}
