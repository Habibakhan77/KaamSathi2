# KaamSaathi — notes for Claude

**Har kaam ke liye, aik bharosemand saathi.**

KaamSaathi is an AI-assisted marketplace for verified local services. Customers describe a problem (in English, Urdu, Pashto or Roman Urdu), the app works out the trade and area, and CNIC-verified providers send quotes. The pilot runs in Swat, Pakistan, and the plan is to grow to all of Pakistan later. It is a BSSE capstone project at the University of Swat (see `README.md` and `docs/`).

## Stack

- **Next.js 14** (App Router) with **React 18** and **TypeScript** (strict).
- **Tailwind CSS 3** (`darkMode: "class"`). Also uses `clsx` and `tailwind-merge`, `framer-motion` for animation and `lucide-react` for icons.
- **Supabase**: Postgres, Auth and Row Level Security, through `@supabase/ssr` and `@supabase/supabase-js`.
- **zod** checks API input.
- AI: a built-in keyword engine for Urdu, Pashto, English and Roman Urdu (`src/lib/ai/`). OpenAI is optional and only used when `OPENAI_API_KEY` is set.
- Tests: `npm run test` runs `node tests/run-tests.js`.

## Commands

```powershell
npm run dev        # http://localhost:3000
npm run build
npm run lint
npm run test
npm run seed:demo              # create or reset the demo accounts and data
npm run seed:demo -- --remove  # delete every demo account and its data
```

## Folder structure

```
src/
  app/                  App Router pages and API route handlers
    (auth)/login, register
    customer/           dashboard, request, bookings
    provider/           dashboard, quotes, subscription, verification
    admin/dashboard
    providers/[id], services, services/[slug] (service detail + rates), how-it-works, about, contact, become-provider, ai-assistant, docs
    api/                admin, ai/{chat,match,parse}, auth, bookings, catalog, complaints,
                        jobs, me, providers, quotes, reviews
  components/           booking, brand (Logo), common, hero, home (MostBookedServices), layout (Navbar, Footer), search, services (detail-page parts)
  config/               contact.ts (phone, WhatsApp, socials), heroSlides.ts, serviceImages.ts (photo + link per category)
  lib/
    ai/                 nlp-parser, matcher, support-chat
    api/                client.ts, hooks.ts, route.ts (helpers for route handlers)
    i18n/               LanguageContext + translations (en / ur / ps)
    location/           LocationContext + swat-areas.ts
    supabase/           browser.ts, server.ts, env.ts, database.types.ts, queries/*
    types.ts, format.ts
  middleware.ts         refreshes the Supabase session cookie on each request
  styles/globals.css    theme tokens (CSS variables) for light and dark mode
supabase/
  migrations/           schema, functions, RLS, reference seed, grants (run in order)
  seed/demo.ts          demo seed script (local machine only)
public/brand, public/hero   logo and hero images
docs/                   SRS, architecture, ER diagram, test cases, feature mapping
tests/run-tests.js
```

All database access goes through the typed functions in `src/lib/supabase/queries/`. Route handlers in `src/app/api/` call those functions; pages do not query Supabase directly.

## Supabase

- **Migrations** live in `supabase/migrations/` and run in filename order:
  `…0001_schema`, `…0002_functions`, `…0003_rls`, `…0004_seed_reference` (8 categories, 13 Swat areas, plans), `…0005_grants` and `20261208000001_nanny_home_care` (replaces Deep Cleaning, id `cleaning`, with Nanny & Home Care, id `nanny`, shown second) and `20261208000002_service_rates` (visit charge + pricing unit on categories, the `service_rates` labour-rate table, and the `category_booking_counts()` RPC). You can run them by pasting each file into the SQL Editor, or with `npx supabase db push`. Add a schema change as a **new** migration file. Do not edit migrations that have already been applied.
- After a schema change, regenerate the types:
  `npx supabase gen types typescript --project-id <ref> --schema public > src/lib/supabase/database.types.ts`
- **RLS does the access control.** For example, a provider only sees a job as a lead when `is_open_lead_for_me` matches it to their trade and service areas.
- **`npm run seed:demo`** (`supabase/seed/demo.ts`, run with `tsx`) creates the demo accounts, providers, jobs, quotes, bookings, reviews, a complaint and fraud flags. Every row has a fixed id, so running it again resets the demo data instead of adding copies. It never touches real users or reference data.

### Environment variables

`.env.example` lists them. Real values go in `.env.local`, which git ignores.

| Variable | Where it is used | Exposure |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser, server, seed | public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser and server (publishable key; RLS limits what it can do) | public |
| `SUPABASE_SERVICE_ROLE_KEY` | **only** `supabase/seed/demo.ts` | **server-only secret**: it bypasses RLS |
| `OPENAI_API_KEY` | `src/lib/ai/nlp-parser.ts`, `support-chat.ts` (optional) | **server-only secret** |
| `NEXT_PUBLIC_APP_URL` | `metadataBase` in `layout.tsx` and the email-confirmation redirect | public |

- Never add `NEXT_PUBLIC_` to a secret, and never import a secret into client code.
- ESLint (`.eslintrc.json`) fails the lint if `SUPABASE_SERVICE_ROLE_KEY` appears anywhere in `src/`. Keep it that way.

## Brand and design

- **Primary:** dark green. `brand-600` is `#0A5C2E` (the logo green) and `brand-700` is `#064A25`. The full `brand-50…900` scale is in `tailwind.config.ts`.
- **Accent:** amber. `accent-amber` is `#F5A524`, with `accent-amberHover` at `#E0931B`.
- Near-black `#151515`. Fonts: Inter (body), Plus Jakarta Sans (headings), Noto Nastaliq Urdu and Noto Naskh Arabic (Urdu and Pashto).
- **Light and dark mode** both have to work. Use the semantic tokens (`bg-surface`, `text-themeText-primary`, `border-themeBorder` and so on, defined in `globals.css`) instead of raw greys. All text must meet WCAG AA contrast.
- **The current homepage (`src/app/page.tsx` and its components) is the approved design and the style reference.** New pages should match its spacing, cards, shadows (`shadow-card`, `shadow-cardHover`), radii and typography. Do not redesign it unless asked.
- The logo is always rendered with `<Logo />` from `src/components/brand/Logo.tsx`.

## Users and roles

- **customer**: posts job requests, compares quotes, books, tracks the job, then reviews it or files a complaint.
- **provider**: completes CNIC verification, gets leads in their trade and areas, sends quotes, updates booking status and manages a subscription.
- **admin**: reviews the verification queue, the fraud flags and complaints.

### Demo logins (made by `npm run seed:demo`; one-click buttons on `/login`)

All demo accounts use the password `password123`.

| Role | Email | Person |
|---|---|---|
| Customer | `customer@kaamsaathi.pk` | Ahmad Jan, Mingora |
| Provider | `provider@kaamsaathi.pk` | Rashid Khan, a verified electrician in Saidu Sharif who serves Saidu Sharif, Mingora and Kanju |
| Admin | `admin@kaamsaathi.pk` | KaamSaathi Admin |

The seed also creates the customers Sardar Ali and Dr. Karim, plus the providers Gulzar Ahmed (AC), Shah Faisal (plumber), Bakht Zada (carpenter), Shaista Bibi (nanny in Mingora) and Tariq Mehmood (solar, verification still pending).

### Demo flow

1. Log in as the **customer** and post an **Electrician** job in **Mingora, Saidu Sharif or Kanju**.
2. Log in as the **provider** (Rashid Khan). The job shows up in his leads, because it matches his trade and one of his areas. Send a quote.
3. Back as the customer: accept the quote, then follow the booking through on the way, in progress and completed. Leave a review.
4. Log in as the **admin** to see the verification queue (Tariq is pending), the fraud flags and complaints.

A job in any other area or trade will **not** reach Rashid. Keep this in mind when demoing.

## Service areas (all of Swat)

Mingora, Saidu Sharif, Kanju, Fizagat, Barikot, Kabal, Matta, Khwazakhela, Charbagh, Madyan, Bahrain, Kalam, Malam Jabba.

Forms and filters load the areas from the database (the `areas` table, seeded in migration `…0004`). `src/lib/location/swat-areas.ts` keeps a copy for the navbar location picker, so the two lists must stay the same. "Swat" by itself means the whole district, with no area filter.

## Coding rules

- **Typed components.** Give every component typed props and do not use `any`. Use the types in `src/lib/types.ts` and `database.types.ts`.
- **No inline styles.** Use Tailwind classes and the theme tokens, not `style={{…}}`.
- **Mobile-first.** Write the base styles for small screens, then add `sm:`, `md:` and `lg:` styles.
- **Accessible.** Use semantic HTML and labels on form fields. Icon-only buttons need an `aria-label`. Make everything keyboard reachable with a visible focus ring, and keep AA contrast in both themes.
- **Images** go through `next/image`, never a bare `<img>`.
- **Metadata and headings.** Every page exports its own `metadata` (title and description), and every page has exactly **one `<h1>`**.
- **No hardcoded counts or domains.** Read numbers (providers, jobs, ratings, areas) from the data, and build URLs from `NEXT_PUBLIC_APP_URL`. Contact details live only in `src/config/contact.ts`.
- **Never commit secrets** such as `.env.local` or keys. Only `.env.example` with placeholder values is committed.
- Keep text translatable through `src/lib/i18n/translations.ts` where the page already uses it.

## Workflow

- **Show a plan first** before any big change (several files, a schema change or a redesign), and wait for approval.
- After every change, run **`npm run build`** and **`npm run lint`**. Fix any errors before saying the work is done.
- **Commit straight to `main`.** Do not create branches or pull requests. Push to `origin main` when asked.
- On PowerShell, commit with a message file, not `-m`:
  ```powershell
  # write the message to a temp file, then
  git commit -F <path-to-message-file>
  ```

## Coming up

- **Exhibition: 9 December 2026.** The demo flow above must work end to end.
- **Domain:** `kaamsaathi.pk`.
- **Deploy on Vercel.** Set the env vars in Vercel, with `NEXT_PUBLIC_APP_URL` pointing at the production domain. Never put `SUPABASE_SERVICE_ROLE_KEY` in Vercel, because the web app does not need it.
