/**
 * KaamSaathi — DEMO data seed (optional; skip it for a real launch).
 *
 *   npm run seed:demo            create or reset the demo accounts and data
 *   npm run seed:demo -- --remove   delete every demo account and its data
 *
 * Creates login accounts (password: password123) for the demo buttons on /login,
 * six demo providers, jobs, quotes, bookings, reviews, a complaint and fraud
 * flags. Every row uses a fixed id, so re-running resets the demo data instead
 * of duplicating it. Real users and the reference data (categories, areas,
 * plans from migration 0004) are never touched.
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (read from
 * .env.local). The secret key bypasses RLS, so this script must only ever run
 * on your own machine — it is not part of the web app.
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../src/lib/supabase/database.types";

// ─── env ────────────────────────────────────────────────────────────────────
function loadEnvFile(file: string) {
  const path = resolve(process.cwd(), file);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m || process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}
loadEnvFile(".env.local");
loadEnvFile(".env");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const db = createClient<Database>(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ─── fixed ids ──────────────────────────────────────────────────────────────
const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const DEMO_PASSWORD = "password123";

const U = {
  ahmad: uid(1),
  sardar: uid(2),
  karim: uid(3),
  rashid: uid(101),
  gulzar: uid(102),
  shah: uid(103),
  bakht: uid(104),
  tariq: uid(105),
  shaista: uid(106),
  admin: uid(900),
};
const J = { ac: uid(201), breaker: uid(202), plumbingPast: uid(203), upsLead: uid(204), clinicLead: uid(205), rashidPast: uid(206) };
const Q = { ac: uid(301), breaker: uid(302), plumbingPast: uid(303), rashidPast: uid(306) };
const B = { breaker: uid(402), plumbingPast: uid(403), rashidPast: uid(406) };
const F = { duplicate: uid(501), pricing: uid(502), unverified: uid(503) };
const V = { rashid: uid(601), tariq: uid(605) };

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const day = (minutesAgo: number) => ago(minutesAgo).slice(0, 10);

function check<R extends { data: unknown; error: { message: string } | null }>(
  label: string,
  result: R
): NonNullable<R["data"]> {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return (result.data ?? []) as NonNullable<R["data"]>;
}

// ─── accounts ───────────────────────────────────────────────────────────────
interface DemoUser {
  id: string;
  email: string;
  role: "customer" | "provider" | "admin";
  fullName: string;
  phone: string;
  areaId: string;
  address: string;
  categoryId?: string;
}

const users: DemoUser[] = [
  { id: U.ahmad, email: "customer@kaamsaathi.pk", role: "customer", fullName: "Ahmad Jan", phone: "0345-9123456", areaId: "mingora", address: "House #12, Mohallah Shahdara, Mingora" },
  { id: U.sardar, email: "sardar.ali@kaamsaathi.pk", role: "customer", fullName: "Sardar Ali", phone: "0344-2211334", areaId: "kanju", address: "Street 3, Kanju Township" },
  { id: U.karim, email: "dr.karim@kaamsaathi.pk", role: "customer", fullName: "Dr. Karim", phone: "0346-5566778", areaId: "saidu-sharif", address: "Clinic Lane, Saidu Sharif" },
  { id: U.rashid, email: "provider@kaamsaathi.pk", role: "provider", fullName: "Rashid Khan", phone: "0346-8234567", areaId: "saidu-sharif", address: "Main Hospital Road, Saidu Sharif", categoryId: "electrician" },
  { id: U.gulzar, email: "gulzar.ac@kaamsaathi.pk", role: "provider", fullName: "Gulzar Ahmed", phone: "0347-1122334", areaId: "mingora", address: "New Road, Near Nishat Chowk, Mingora", categoryId: "ac-technician" },
  { id: U.shah, email: "shah.plumber@kaamsaathi.pk", role: "provider", fullName: "Shah Faisal", phone: "0348-9988776", areaId: "kanju", address: "Airport Road, Kanju", categoryId: "plumber" },
  { id: U.bakht, email: "bakht.carpenter@kaamsaathi.pk", role: "provider", fullName: "Bakht Zada", phone: "0342-5544332", areaId: "barikot", address: "Bazaar Barikot", categoryId: "carpenter" },
  { id: U.tariq, email: "tariq.solar@kaamsaathi.pk", role: "provider", fullName: "Tariq Mehmood", phone: "0341-7788990", areaId: "saidu-sharif", address: "Near Wadudia Hall, Saidu Sharif", categoryId: "solar" },
  { id: U.shaista, email: "shaista.nanny@kaamsaathi.pk", role: "provider", fullName: "Shaista Bibi", phone: "0343-6655441", areaId: "mingora", address: "Gulkada, Mingora", categoryId: "nanny" },
  { id: U.admin, email: "admin@kaamsaathi.pk", role: "admin", fullName: "KaamSaathi Admin", phone: "0340-0000000", areaId: "mingora", address: "" },
];

const providers = [
  { id: U.rashid, business_name: "Rashid Electric & Smart Inverter Services", cnic: "15602-1234567-1", areas: ["saidu-sharif", "mingora", "kanju"], skills: ["House Wiring", "UPS Installation", "Circuit Breakers", "Solar Inverters", "LED Concealed Lighting"], experience_years: 9, hourly_rate: 800, approved: true, is_promoted: true, subscription_tier: "pro" as const, bio: "Certified electrical technician from VTI Swat. Specialist in fault-finding, heavy appliance wiring, and 3-phase domestic setups. Polite, punctual, and equipped with genuine testing tools." },
  { id: U.gulzar, business_name: "Swat Chill AC & Heating Solutions", cnic: "15602-7654321-3", areas: ["mingora", "saidu-sharif", "fizagat"], skills: ["Inverter AC Gas Refill", "Leakage Welding", "PCB Board Diagnostics", "Deep Chemical Wash", "Heating Cycle Repair"], experience_years: 7, hourly_rate: 1200, approved: true, is_promoted: true, subscription_tier: "elite" as const, bio: "Experienced inverter refrigeration technician. We test gas pressure using digital manifolds and guarantee zero leaks after welding." },
  { id: U.shah, business_name: "Faisal Sanitary & Master Plumbing", cnic: "15602-9871234-5", areas: ["kanju", "mingora", "barikot"], skills: ["PPRC / CPVC Hot & Cold Piping", "Water Tank Float Automation", "Geyser Installation & Descaling", "Underground Leak Detection"], experience_years: 12, hourly_rate: 700, approved: true, is_promoted: false, subscription_tier: "basic" as const, bio: "Master sanitary technician serving Swat valley for 12 years. Specialized in high-pressure bathroom fittings and Turkish concealed flush cisterns." },
  { id: U.bakht, business_name: "Zada Woodcraft & Furniture Clinic", cnic: "15601-3322110-7", areas: ["barikot", "mingora", "saidu-sharif"], skills: ["Door Lock Replacement", "Custom Kitchen Cabinets", "Wood Lacquer Polish", "Sofa Frame Repair", "Ceiling Panels"], experience_years: 15, hourly_rate: 900, approved: true, is_promoted: false, subscription_tier: "basic" as const, bio: "Generational Swati craftsman. Specializes in traditional Swati deodar woodwork as well as sleek contemporary MDF and UV sheet kitchen installations." },
  { id: U.tariq, business_name: "Tariq Green Energy & Solar Systems", cnic: "15602-4455667-9", areas: ["saidu-sharif", "mingora", "kanju", "fizagat", "madyan"], skills: ["Net Metering Setup", "Hybrid Inverter Config", "Lithium Battery Banking", "Solar Angle Optimization", "Lightning Arrestor"], experience_years: 6, hourly_rate: 1500, approved: false, is_promoted: false, subscription_tier: "pro" as const, bio: "PEC registered solar associate. Expert in 3kW to 20kW on-grid and hybrid solar installations tailored for Swat's climate and load variations." },
  { id: U.shaista, business_name: "Shaista Nanny & Home Care", cnic: "15602-8866442-4", areas: ["mingora"], skills: ["Infant & Toddler Care", "School Pick-up & Homework Help", "Children's Meals", "Light Home Help", "Full day: PKR 3,000/day"], experience_years: 8, hourly_rate: 400, approved: true, is_promoted: false, subscription_tier: "basic" as const, bio: "Caring and patient nanny from Mingora with 8 years of experience looking after babies and young children. First-aid trained, punctual and trusted by local families. Rates: PKR 400 per hour or PKR 3,000 per day." },
];

const mask = (cnic: string) => `${cnic.slice(0, 5)}-*******-${cnic.slice(-1)}`;

async function ensureUser(u: DemoUser) {
  const metadata = { role: u.role === "admin" ? "customer" : u.role, full_name: u.fullName, phone: u.phone, area_id: u.areaId, category_id: u.categoryId };
  const created = await db.auth.admin.createUser({
    id: u.id,
    email: u.email,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: metadata,
  });
  if (created.error) {
    // Already exists from an earlier run: reset its password so demo logins keep working.
    const existing = await db.auth.admin.getUserById(u.id);
    if (existing.error || !existing.data.user) {
      throw new Error(`Could not create ${u.email}: ${created.error.message}`);
    }
    check(
      `reset ${u.email}`,
      await db.auth.admin.updateUserById(u.id, { password: DEMO_PASSWORD, email_confirm: true, user_metadata: metadata })
    );
  }
  // Upsert, not update: an auth user created before the sign-up trigger existed
  // (or by an older schema) has no profile row, and an UPDATE would silently
  // match nothing — which later breaks every foreign key that points at it.
  check(
    `profile ${u.email}`,
    await db.from("profiles").upsert(
      { id: u.id, email: u.email, role: u.role, full_name: u.fullName, phone: u.phone, area_id: u.areaId, address: u.address || null, is_active: true },
      { onConflict: "id" }
    )
  );
  if (u.role === "provider") {
    const p = providers.find((x) => x.id === u.id)!;
    check(
      `provider row ${u.email}`,
      await db
        .from("providers")
        .upsert({ id: u.id, display_name: u.fullName, business_name: p.business_name, category_id: u.categoryId! }, { onConflict: "id" })
    );
  }
}

async function assertAccountsReady() {
  const ids = users.map((u) => u.id);
  const profiles = check("check profiles", await db.from("profiles").select("id").in("id", ids));
  const missing = users.filter((u) => !profiles.some((p) => p.id === u.id));
  if (missing.length) throw new Error(`profiles missing for: ${missing.map((u) => u.email).join(", ")}`);
  const provIds = providers.map((p) => p.id);
  const provRows = check("check providers", await db.from("providers").select("id").in("id", provIds));
  if (provRows.length !== provIds.length) throw new Error("some demo provider rows are missing");
}

// ─── remove ─────────────────────────────────────────────────────────────────
async function removeDemoData() {
  const ids = users.map((u) => u.id);
  check("delete demo fraud flags", await db.from("fraud_flags").delete().in("id", Object.values(F)));
  // Only rows owned by demo customers: a real customer's booking with a demo
  // provider is left alone. Reviews, complaints, events, quotes and job_private
  // cascade from these deletes.
  check("delete demo bookings", await db.from("bookings").delete().in("customer_id", ids));
  check("delete demo jobs", await db.from("jobs").delete().in("customer_id", ids));
  check("delete stray demo complaints", await db.from("complaints").delete().in("customer_id", ids));
}

async function removeDemoUsers() {
  for (const u of users) {
    const res = await db.auth.admin.deleteUser(u.id);
    if (res.error && !/not.?found/i.test(res.error.message)) throw new Error(`delete ${u.email}: ${res.error.message}`);
  }
}

// ─── seed ───────────────────────────────────────────────────────────────────
async function assertCategoriesReady() {
  const needed = users
    .map((u) => u.categoryId)
    .filter((c, i, all): c is string => !!c && all.indexOf(c) === i);
  const rows = check("check categories", await db.from("categories").select("id").in("id", needed));
  const missing = needed.filter((id) => !rows.some((r) => r.id === id));
  if (missing.length) {
    throw new Error(`categories missing: ${missing.join(", ")}. Run the newest file in supabase/migrations first.`);
  }
}

async function seed() {
  await assertCategoriesReady();
  console.log("Creating demo accounts and profiles…");
  for (const u of users) await ensureUser(u);
  await assertAccountsReady();

  console.log("Resetting demo jobs, bookings and flags…");
  await removeDemoData();

  console.log("Filling provider profiles…");
  for (const p of providers) {
    check(
      `provider ${p.id}`,
      await db
        .from("providers")
        .update({
          business_name: p.business_name,
          skills: p.skills,
          experience_years: p.experience_years,
          hourly_rate: p.hourly_rate,
          bio: p.bio,
          is_promoted: p.is_promoted,
          subscription_tier: p.subscription_tier,
          verification_status: p.approved ? "approved" : "pending",
          verified_at: p.approved ? ago(60 * 24 * 60) : null,
          cnic_masked: p.approved ? mask(p.cnic) : null,
          is_available: true,
        })
        .eq("id", p.id)
    );
    check("clear areas", await db.from("provider_areas").delete().eq("provider_id", p.id));
    check("areas", await db.from("provider_areas").insert(p.areas.map((area_id) => ({ provider_id: p.id, area_id }))));
  }

  check("clear verification", await db.from("verification_requests").delete().in("provider_id", providers.map((p) => p.id)));
  check(
    "verification",
    await db.from("verification_requests").insert([
      { id: V.rashid, provider_id: U.rashid, cnic_number: "15602-1234567-1", status: "approved", submitted_at: ago(61 * 24 * 60), reviewed_at: ago(60 * 24 * 60), reviewed_by: U.admin, admin_notes: "VTI Swat electrician diploma verified. CNIC photo matched with NADRA format standards." },
      { id: V.tariq, provider_id: U.tariq, cnic_number: "15602-4455667-9", status: "pending", submitted_at: ago(2 * 24 * 60) },
    ])
  );

  console.log("Creating jobs, quotes and bookings…");
  const job = (id: string, customer: DemoUser, category_id: string, area_id: string, title: string, description: string, urgency: "low" | "medium" | "high" | "emergency", status: Database["public"]["Enums"]["job_status"], minutesAgo: number) => ({
    id, customer_id: customer.id, customer_name: customer.fullName, category_id, area_id, title, description, urgency, status,
    preferred_date: day(minutesAgo), preferred_time_slot: "Afternoon (2 PM - 5 PM)", created_at: ago(minutesAgo),
  });
  const [ahmad, sardar, karim] = [users[0], users[1], users[2]];

  check("jobs", await db.from("jobs").insert([
    job(J.ac, ahmad, "ac-technician", "mingora", "Inverter AC not cooling properly in master bedroom", "Haier 1.5 Ton DC inverter turns on and blows air, but outdoor unit trips after 10 minutes and air is not cold. Needs gas pressure check and leak test.", "medium", "quoted", 120),
    job(J.breaker, ahmad, "electrician", "mingora", "Main circuit breaker keeps tripping when geyser is switched on", "Main distribution board smells slightly burnt. Whenever we turn on the 2000W geyser, the 32A breaker trips immediately.", "high", "in_progress", 90),
    job(J.plumbingPast, ahmad, "plumber", "mingora", "Kitchen mixer tap leaking", "Concealed kitchen sink mixer is dripping from the base.", "medium", "completed", 45 * 24 * 60),
    job(J.upsLead, sardar, "electrician", "kanju", "UPS inverter battery not charging after power restoration", "UPS shows battery low even after a full night of power. Wiring may be loose.", "high", "requested", 15),
    job(J.clinicLead, karim, "electrician", "saidu-sharif", "Clinic LED panel ceiling wiring check", "Two LED ceiling panels flicker in the waiting area. Need a wiring inspection.", "medium", "requested", 60),
    job(J.rashidPast, karim, "electrician", "saidu-sharif", "Inverter tripping at clinic", "Inverter trips when the autoclave is switched on.", "high", "completed", 40 * 24 * 60),
  ]));
  check("job_private", await db.from("job_private").insert([
    { job_id: J.ac, customer_id: U.ahmad, address: ahmad.address, contact_phone: ahmad.phone },
    { job_id: J.breaker, customer_id: U.ahmad, address: ahmad.address, contact_phone: ahmad.phone },
    { job_id: J.plumbingPast, customer_id: U.ahmad, address: ahmad.address, contact_phone: ahmad.phone },
    { job_id: J.upsLead, customer_id: U.sardar, address: sardar.address, contact_phone: sardar.phone },
    { job_id: J.clinicLead, customer_id: U.karim, address: karim.address, contact_phone: karim.phone },
    { job_id: J.rashidPast, customer_id: U.karim, address: karim.address, contact_phone: karim.phone },
  ]));

  check("quotes", await db.from("quotes").insert([
    { id: Q.ac, job_id: J.ac, provider_id: U.gulzar, estimated_cost: 2200, duration: "1.5 hours", status: "pending", created_at: ago(100), note: "Can visit today between 3 PM to 5 PM. 15-day service guarantee included.", breakdown: [{ item: "Inspection & Pressure Gauge Diagnostics", cost: 600 }, { item: "Capacitor / Sensor check & coil wash", cost: 800 }, { item: "R410 Refrigerant top-up (up to 30 PSI if needed)", cost: 800 }] },
    { id: Q.breaker, job_id: J.breaker, provider_id: U.rashid, estimated_cost: 1500, duration: "45 mins", status: "accepted", created_at: ago(75), note: "Ready to arrive within 35 minutes. Please keep geyser breaker in OFF position.", breakdown: [{ item: "Urgent Emergency Callout", cost: 500 }, { item: "Distribution Board Terminal Tightening & Load Balance", cost: 500 }, { item: "Breaker Replacement (labour only)", cost: 500 }] },
    { id: Q.plumbingPast, job_id: J.plumbingPast, provider_id: U.shah, estimated_cost: 1200, duration: "1 hour", status: "accepted", created_at: ago(45 * 24 * 60 - 30), note: "Genuine mixer cartridge available.", breakdown: [{ item: "Mixer tap replacement labour", cost: 1200 }] },
    { id: Q.rashidPast, job_id: J.rashidPast, provider_id: U.rashid, estimated_cost: 1800, duration: "1 hour", status: "accepted", created_at: ago(40 * 24 * 60 - 25), note: "Will balance the load and check the changeover.", breakdown: [{ item: "Load balancing & changeover check", cost: 1800 }] },
  ]));

  const rashid = users.find((u) => u.id === U.rashid)!;
  const shah = users.find((u) => u.id === U.shah)!;
  check("bookings", await db.from("bookings").insert([
    { id: B.breaker, job_id: J.breaker, quote_id: Q.breaker, customer_id: U.ahmad, provider_id: U.rashid, category_id: "electrician", customer_name: ahmad.fullName, customer_phone: ahmad.phone, customer_address: ahmad.address, provider_name: rashid.fullName, provider_phone: rashid.phone, total_amount: 1500, status: "in_progress", scheduled_date: day(90), created_at: ago(70) },
    { id: B.plumbingPast, job_id: J.plumbingPast, quote_id: Q.plumbingPast, customer_id: U.ahmad, provider_id: U.shah, category_id: "plumber", customer_name: ahmad.fullName, customer_phone: ahmad.phone, customer_address: ahmad.address, provider_name: shah.fullName, provider_phone: shah.phone, total_amount: 1200, status: "completed", scheduled_date: day(45 * 24 * 60), created_at: ago(45 * 24 * 60 - 40) },
    { id: B.rashidPast, job_id: J.rashidPast, quote_id: Q.rashidPast, customer_id: U.karim, provider_id: U.rashid, category_id: "electrician", customer_name: karim.fullName, customer_phone: karim.phone, customer_address: karim.address, provider_name: rashid.fullName, provider_phone: rashid.phone, total_amount: 1800, status: "completed", scheduled_date: day(40 * 24 * 60), created_at: ago(40 * 24 * 60 - 30) },
  ]));

  const ev = (booking_id: string, status: Database["public"]["Enums"]["job_status"], note: string, minutesAgo: number, actor_id: string) => ({ booking_id, status, note, actor_id, created_at: ago(minutesAgo) });
  const P1 = 45 * 24 * 60;
  const P2 = 40 * 24 * 60;
  check("booking_events", await db.from("booking_events").insert([
    ev(B.breaker, "requested", "Customer posted urgent electrical request", 90, U.ahmad),
    ev(B.breaker, "quoted", "Rashid Khan sent a quote of PKR 1500", 75, U.rashid),
    ev(B.breaker, "accepted", "Ahmad Jan accepted the quote", 70, U.ahmad),
    ev(B.breaker, "on_the_way", "Rashid Khan dispatched on motorbike from Saidu Sharif", 55, U.rashid),
    ev(B.breaker, "in_progress", "Technician on site inspecting distribution board", 30, U.rashid),
    ev(B.plumbingPast, "requested", "Service requested", P1, U.ahmad),
    ev(B.plumbingPast, "quoted", "Shah Faisal sent a quote of PKR 1200", P1 - 30, U.shah),
    ev(B.plumbingPast, "accepted", "Booking confirmed", P1 - 40, U.ahmad),
    ev(B.plumbingPast, "on_the_way", "Provider on the way", P1 - 75, U.shah),
    ev(B.plumbingPast, "in_progress", "Replacing mixer tap", P1 - 105, U.shah),
    ev(B.plumbingPast, "completed", "Work tested and handed over", P1 - 150, U.shah),
    ev(B.rashidPast, "requested", "Service requested", P2, U.karim),
    ev(B.rashidPast, "quoted", "Rashid Khan sent a quote of PKR 1800", P2 - 25, U.rashid),
    ev(B.rashidPast, "accepted", "Booking confirmed", P2 - 30, U.karim),
    ev(B.rashidPast, "in_progress", "Inspecting inverter and changeover", P2 - 80, U.rashid),
    ev(B.rashidPast, "completed", "Load balanced, inverter no longer trips", P2 - 140, U.rashid),
  ]));

  console.log("Adding reviews, a complaint and fraud flags…");
  check("reviews", await db.from("reviews").insert([
    { booking_id: B.plumbingPast, provider_id: U.shah, customer_id: U.ahmad, customer_name: ahmad.fullName, rating: 5, comment: "Shah Faisal bhai arrived on time in Mingora from Kanju. Changed our kitchen sink concealed mixer with zero leakage. Very polite and honest pricing.", created_at: ago(P1 - 200) },
    { booking_id: B.rashidPast, provider_id: U.rashid, customer_id: U.karim, customer_name: karim.fullName, rating: 5, comment: "Rashid Khan diagnosed our inverter tripping in 10 minutes. Clean wiring and genuine breaker installed. Strongly recommended in Swat!", created_at: ago(P2 - 200) },
  ]));
  check("complaints", await db.from("complaints").insert([
    { booking_id: B.plumbingPast, customer_id: U.ahmad, provider_id: U.shah, subject: "Minor water drop around teflon tape joint", description: "After two days of tap installation, a small droplet seeps from the threaded joint. Requesting the technician to tighten the teflon seal under the 7-day guarantee.", status: "resolved", admin_notes: "Shah Faisal revisited and re-threaded with fresh heavy-duty teflon tape at zero extra cost. Customer confirmed satisfied.", created_at: ago(P1 - 2 * 24 * 60), resolved_at: ago(P1 - 3 * 24 * 60) },
  ]));
  check("fraud_flags", await db.from("fraud_flags").insert([
    { id: F.duplicate, provider_id: null, severity: "high", flag_type: "duplicate_cnic", description: "Duplicate CNIC 15602-*******-1 submitted by a new applicant account. Matches existing verified provider Rashid Khan. Applicant blocked.", status: "blocked", flagged_at: ago(30 * 24 * 60) },
    { id: F.pricing, provider_id: U.gulzar, severity: "low", flag_type: "abnormal_pricing_deviation", description: "Quotation of PKR 8,500 submitted for routine AC washing is 340% higher than the Swat median (PKR 1,200). Automated pricing advisory issued.", status: "reviewed", flagged_at: ago(35 * 24 * 60) },
    { id: F.unverified, provider_id: U.tariq, severity: "medium", flag_type: "unverified_high_quote_activity", description: "Provider attempted 5 quotes before CNIC verification was approved. Quotes were blocked until approval.", status: "investigating", flagged_at: ago(24 * 60) },
  ]));

  console.log("Recomputing ratings and completed-job counts from the data…");
  for (const p of providers) {
    const reviews = check("ratings", await db.from("reviews").select("rating").eq("provider_id", p.id));
    const completed = check("completed", await db.from("bookings").select("id", { count: "exact" }).eq("provider_id", p.id).eq("status", "completed"));
    const avg = reviews.length ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : 0;
    check(
      "provider stats",
      await db.from("providers").update({ rating: avg, review_count: reviews.length, completed_jobs: completed.length }).eq("id", p.id)
    );
  }
}

// ─── main ───────────────────────────────────────────────────────────────────
async function main() {
  if (process.argv.includes("--remove")) {
    console.log("Removing demo data and demo accounts…");
    await removeDemoData();
    await removeDemoUsers();
    console.log("Done. Demo data removed; real users and reference data were not touched.");
    return;
  }
  await seed();
  console.log("\nDone. Demo logins (password: password123):");
  for (const u of users.filter((x) => [U.ahmad, U.rashid, U.admin].includes(x.id))) {
    console.log(`  ${u.role.padEnd(8)} ${u.email}`);
  }
}

main().catch((err) => {
  console.error("\nSeed failed:", err instanceof Error ? err.message : err);
  console.error("Have you applied every migration in supabase/migrations first?");
  process.exit(1);
});
