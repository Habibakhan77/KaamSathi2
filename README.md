# KaamSaathi: AI-Powered Verified Local Services Marketplace for Pakistan
**BS Software Engineering Capstone Project — University of Swat**  
*Researchers:* Habiba Khan &amp; Laiba Khaist  
*Supervisor:* Muhammad Hamza (Department of Computer Science &amp; Software Engineering)  
*Tagline:* **"Har kaam ke liye, aik bharosemand saathi."**

---

## 🌟 Overview
KaamSaathi is a modern, verified full-stack web marketplace designed to solve the blue-collar trust deficit in Pakistan, piloting in Swat Valley (Mingora, Saidu Sharif, Kanju, Barikot, Madyan, Fizagat) with a roadmap to scale across Khyber Pakhtunkhwa and Pakistan.

The platform bridges local households with government CNIC-audited and skill-verified technicians (Ustads) across 8 critical trade categories:
1. Electrician (wiring, circuit breakers, solar/UPS)
2. Nanny & Home Care (trusted nannies for child care and home care)
3. Plumber (concealed pipe leaks, geysers, sanitary fittings)
4. AC Technician (inverter gas refill, PCB repair, deep chemical wash)
5. Carpenter (woodcraft, lacquer polish, locks, cabinetry)
6. Solar & Inverter (net-metering, battery diagnostics, solar arrays)
7. Painter & Finisher (wall putty, moisture/seelan dampness, weather sheet)
8. Appliance Repair (washing machines, microwave ovens, refrigerators)

---

## 🚀 Quick Start (Supabase)

All data (users, providers, categories, areas, jobs, quotes, bookings, reviews) lives in Supabase PostgreSQL, protected by Row Level Security.

### 1. Prerequisites
- Node.js 20+ (LTS) & npm
- A Supabase project (free tier is fine)

### 2. Environment
Copy `.env.example` to `.env.local` and fill in the values from **Supabase → Project Settings → API**.
`.env.local` is git-ignored. The secret (service role) key is only read by `npm run seed:demo`; it is never used by the web app.

### 3. Apply the database migrations (once)
Run every file in `supabase/migrations/` **in filename order**. Pick one option:

**Option A: SQL Editor (no install)**
1. Open your project at supabase.com → **SQL Editor** → **New query**.
2. Paste the whole of `20261129000001_schema.sql` and click **Run**.
3. Repeat for `…000002_functions.sql`, `…000003_rls.sql`, `…000004_seed_reference.sql`, `…000005_grants.sql`, `20261208000001_nanny_home_care.sql` and `20261208000002_service_rates.sql`.
4. Check under **Table Editor**: `categories` has 8 rows and `areas` has 13.

**Option B: Supabase CLI**
```powershell
npx supabase login
npx supabase link --project-ref <your-project-ref>   # the part before .supabase.co
npx supabase db push
```

### 4. Auth setting
In **Authentication → Sign In / Providers → Email**, either turn **Confirm email** off (simplest for a demo) or leave it on. If it stays on, new users must click the link in their email before they can sign in.

### 5. Demo data (optional; skip it for a real launch)
```powershell
npm run seed:demo              # creates the demo accounts, providers, jobs, quotes, bookings, reviews
npm run seed:demo -- --remove  # deletes all demo accounts and their data
```
Re-running `seed:demo` resets the demo data; it never touches real users.

### 6. Run
```powershell
npm install
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000).

### Regenerating TypeScript types after a schema change
```powershell
npx supabase gen types typescript --project-id <your-project-ref> --schema public > src/lib/supabase/database.types.ts
```

---

## 🔑 Demo Accounts (1-Click Login)
Created by `npm run seed:demo` and shown as 1-click buttons on the `/login` page:

| Role | Demo Email | Password | Preloaded Context |
|---|---|---|---|
| **Customer** | `customer@kaamsaathi.pk` | `password123` | Ahmad Jan, Mohallah Shahdara, Mingora. Has active electrical and AC requests. |
| **Provider** | `provider@kaamsaathi.pk` | `password123` | Rashid Khan, Saidu Sharif. CNIC-verified electrician; rating and job count are computed from his reviews and bookings. |
| **Admin** | `admin@kaamsaathi.pk` | `password123` | University of Swat Project Evaluation Team. Access to verification queue & fraud engine. |

---

## 🎨 Brand Identity & Logo
The official logo asset is stored at `/public/brand/kaamsaathi-logo.png` and rendered across the application using `<Logo />`:
- Authentic rounded-square deep green icon with a white house outline, 4-pane window, and white curved valley path.
- Exact primary green: `#0A5C2E` (gradient toward `#064A25` for depth).
- Near-black: `#151515`.
- Wordmark: "Kaam" in `#151515` (or `#F2F7F4` in dark mode) and "Saathi" in `#0A5C2E` (or `#1EB55E` in dark mode).

---

## 👁️ Critical: WCAG AA Text Contrast & Readability
Readability is strictly guaranteed across both light and dark themes via CSS semantic variables:
- **Light Theme (Default)**: Background `#F7FAF8`, Surface `#FFFFFF`, Body Text `#151515` (**17.38:1** contrast ratio), Secondary Text `#3E4F47` (**8.28:1** contrast ratio).
- **Dark Theme**: Background `#0B1410`, Surface `#111F18`, Body Text `#F2F7F4` (**17.28:1** contrast ratio), Secondary Text `#B8C9C0` (**10.83:1** contrast ratio).
- Zero low-opacity text, zero washed-out grey-on-grey text, solid scrims behind illustrations.

---

## 🧠 AI NLP & Regional Language Engine
- **POST `/api/ai/parse`**: Accepts free-form problem inquiries in English, Urdu (اردو), Pashto (پښتو), and Roman Urdu.
- **Microphone Voice Search**: Integrates the HTML5 Web Speech API for spoken inquiries.
- **Fallback Engine**: 100% deterministic keyword and symptom extraction active when OpenAI keys are not configured.
- **Matching & Fraud Engine**: Ranks technicians by proximity, verification, rating, and availability; detects duplicate CNIC identity theft and abnormal pricing (>300% deviation).

---

## 📁 Repository Structure
```
kaamsaathi/
├── docs/                       # BSSE Viva Defense Deliverables
│   ├── SRS_SUMMARY.md
│   ├── ARCHITECTURE.md
│   ├── ER_DIAGRAM.md
│   ├── TEST_CASES.md
│   └── FEATURE_MAPPING.md
├── public/
│   └── brand/                  # Logo PNG/JPEG/SVG assets & favicon
├── src/
│   ├── app/                    # Next.js App Router (Landing, Services, Dashboards, APIs)
│   ├── components/             # Reusable Logo, Navbar, Footer, AI Search, Job Tracker
│   ├── lib/                    # Types, Supabase clients + typed queries, AI NLP matcher, i18n
│   └── styles/globals.css      # WCAG AA semantic tokens
├── supabase/
│   ├── migrations/             # Schema, functions, RLS policies, reference data (categories, 13 Swat areas, plans)
│   └── seed/demo.ts            # Optional demo accounts & data (npm run seed:demo)
└── tests/
    └── run-tests.js            # Automated integration & unit test suite
```

---

## 🧪 Automated Testing
Run the project test suite:
```powershell
npm run test
# or
node tests/run-tests.js
```

---

## 📜 Academic Honesty Disclosure
KaamSaathi is an engineering capstone project designed and defended at the University of Swat. All statistical metrics and provider profiles are simulated pilot demonstration data for academic evaluation.
