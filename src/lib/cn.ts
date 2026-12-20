import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Join class names; when two utilities clash (h-11 and h-9), the later one wins. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
