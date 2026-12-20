# Paalam: trilingual job portal (front end)

A complete Next.js front end for a Sri Lankan job portal, in **English, Sinhala and Tamil**.
It has a public website and three separate portals: job seeker, employer and super admin.

Job seekers never pay. Employers pay to post jobs (single post or monthly plan).

> "Paalam" (පාලම / பாலம்) means *bridge* in both Sinhala and Tamil. It is a placeholder
> brand. Rename it in one file: `src/lib/config.ts`.

Everything shown is **fictional sample data**. Photos load from [Pexels](https://www.pexels.com).

---

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Needs Node 20.9 or newer.

## Put it on Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com choose **Add New > Project** and import the repository.
3. Keep the defaults (framework: Next.js) and press **Deploy**.

No environment variables are required. Two optional ones:

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your own domain, e.g. `https://www.example.lk`. Used for canonical links, the sitemap and share cards. Without it the Vercel URL is used. |
| `NEXT_PUBLIC_DEMO` | Set to `0` to hide the "Demo" portal switcher and the sample-data note in the footer. |

## Try the three portals

Open **Log in** and use "Explore the demo", or press the **Demo** button at the bottom right of any page.

| Portal | Demo account | Address |
| --- | --- | --- |
| Job seeker | Kavindu Jayasuriya | `/en/seeker` |
| Employer | Ruwan Dissanayake, Orbitra Technologies | `/en/employer` |
| Super admin | Ishara Fernando | `/en/admin` |

You can also log in with any sample user's email (see Admin > Users) and any password of 6+ characters.

A good walk-through for a client:

1. As the **employer**, post a job. It uses one job post from the plan and goes to "In review".
2. Switch to **super admin** and approve it from the review queue.
3. Open **Find jobs**: the job is now public, in all three languages.
4. As the **job seeker**, apply. Switch back to the employer and move the applicant across the board.
5. As the admin, change a price under **Plans and pricing** and see the public pricing page update.

Changes are saved in the browser (localStorage), so each visitor has their own sandbox.
"Reset demo data" restores the original sample data.

## What is included

**Public website**
home, job search with filters, job page, companies, company page, employer pricing, about, contact, help, terms, privacy, log in, sign up, 404.

**Job seeker portal** (free)
overview, applications with progress tracking, saved jobs, profile and CV builder, job alerts, settings.

**Employer portal** (paid)
overview with charts, job management, post / edit a job with live preview, applicant board (drag and drop) and list, company profile, billing with plans, checkout and invoices, team seats.

**Super admin portal**
platform overview, review queue, users, companies, jobs, applications, payments and refunds, plans and pricing, job fields, activity log, site settings (announcement bar, moderation, sign-ups).

Create, read, update and delete work in every list, limited to what each role should control.

**Across the site**
three languages on every screen, light and dark theme, phone to desktop layouts, keyboard focus styles, reduced-motion support.

## SEO

- Server-rendered pages with a language prefix: `/en`, `/si`, `/ta`
- Translated titles and descriptions, canonical links and `hreflang` alternates on every page
- `sitemap.xml` (all pages in all languages), `robots.txt`, web manifest, share image
- Structured data: `JobPosting` on job pages, `Organization`, `WebSite` with search, `BreadcrumbList`, `FAQPage`
- Portal pages are marked `noindex` and blocked in `robots.txt`
- Visitors without a language in the address are redirected by saved choice, then browser language

## Where things live

```
src/
  app/[locale]/            every route, grouped by area
    (site)/                public website
    (auth)/                log in and sign up
    seeker/ employer/ admin/   the three portals
  components/              UI kit, charts, data table, site and dashboard pieces
  data/seed.ts             all sample data (companies, jobs, users, plans, payments)
  data/describe.ts         trilingual job and company copy for the sample data
  i18n/dictionaries/       en.ts, si.ts, ta.ts: every word in the interface
  lib/store.ts             the demo "backend": one store, saved in the browser
  lib/config.ts            brand name, contact details, site URL
  app/globals.css          design tokens (colours, type, dark theme)
```

## Make it yours

- **Brand name and contact details**: `src/lib/config.ts`
- **Colours**: the tokens at the top of `src/app/globals.css`
- **Text**: `src/i18n/dictionaries/*.ts`. TypeScript reports any key missing from a language.
- **Photos**: change the Pexels photo IDs in `src/data/seed.ts` and in the home page component. If a photo ever fails to load, a brand-coloured panel is shown instead.
- **Characters**: the illustrated professionals on the home and log-in pages are drawn in code in `src/components/site/people.tsx`. Each one is a short recipe (skin, hair, outfit, headwear), so you can recolour one or add a new one for a new job field without any image files.
- **Prices and plans**: `src/data/seed.ts`, or live from Admin > Plans and pricing.

## Connecting a real backend

The pages only talk to the actions in `src/lib/store.ts` (`apply`, `saveJob`, `purchase`, `setJobStatus` and so on).
Keep the action names, replace their bodies with API calls, and add real authentication and a payment gateway.
The checkout screen is a demo: it shows a test card and charges nothing.

## Built with

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Zustand, Lucide icons.
Fonts: Anek Latin, Anek Tamil and Noto Sans Sinhala (open source, bundled with the build).
