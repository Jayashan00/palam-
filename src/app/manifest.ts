import type { MetadataRoute } from 'next';
import { site } from '@/lib/config';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} | Jobs in Sri Lanka`,
    short_name: site.name,
    description: 'Find jobs across Sri Lanka in Sinhala, Tamil and English.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1f1470',
    theme_color: '#1f1470',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
