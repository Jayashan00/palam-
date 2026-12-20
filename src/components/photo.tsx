'use client';

import Image, { type ImageLoaderProps } from 'next/image';
import { useCallback, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';

export const pexelsUrl = (id: number, width = 1200, height?: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}${
    height ? `&h=${height}&fit=crop` : ''
  }`;

interface PhotoProps {
  /** Pexels photo ID. All photography on the site comes from pexels.com. */
  id: number;
  alt: string;
  /** height / width. When set, Pexels crops the photo server-side to this shape. */
  ratio?: number;
  sizes?: string;
  eager?: boolean;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
}

/**
 * A photo from the Pexels CDN, resized by Pexels itself (no image-optimisation
 * quota used on Vercel). The brand gradient behind it doubles as the loading
 * state and as the fallback if a photo is ever removed.
 */
export function Photo({ id, alt, ratio, sizes = '100vw', eager = false, className, imgClassName, style }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const loader = useCallback(
    ({ src, width }: ImageLoaderProps) => {
      const w = Math.min(width, 1600);
      const crop = ratio ? `&h=${Math.round(w * ratio)}&fit=crop` : '';
      return `${src}?auto=compress&cs=tinysrgb&w=${w}${crop}`;
    },
    [ratio],
  );

  return (
    <div
      style={style}
      className={cn('relative overflow-hidden bg-[linear-gradient(140deg,var(--deep-2),var(--brand))]', className)}
    >
      {!failed && (
        <Image
          src={`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`}
          alt={alt}
          fill
          sizes={sizes}
          loader={loader}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          onError={() => setFailed(true)}
          className={cn('object-cover', imgClassName)}
        />
      )}
    </div>
  );
}
