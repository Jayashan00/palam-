/**
 * Brand settings. Rename the portal here and it changes everywhere:
 * navigation, metadata, structured data, emails and the footer.
 */
export const site = {
  name: 'Paalam',
  // "Bridge" in Sinhala and Tamil. The word is nearly the same in both.
  nameSi: 'පාලම',
  nameTa: 'பாலம்',
  email: 'hello@paalam.example',
  phone: '+94 11 555 0134',
  address: { street: '42 Lake Drive', city: 'Colombo 02', country: 'LK' },
  social: { facebook: '#', linkedin: '#', instagram: '#', youtube: '#' },
  /** Shows the "sample data" notice and the portal switcher. Set NEXT_PUBLIC_DEMO=0 to hide. */
  demo: process.env.NEXT_PUBLIC_DEMO !== '0',
} as const;

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${prod}`;
  const preview = process.env.VERCEL_URL;
  if (preview) return `https://${preview}`;
  return 'http://localhost:3000';
}
