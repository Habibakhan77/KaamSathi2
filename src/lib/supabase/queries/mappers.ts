import type { Json, Tables } from "../database.types";
import type {
  AIParsedIntent,
  Booking,
  Category,
  Complaint,
  FraudFlag,
  ProviderProfile,
  Quotation,
  QuoteBreakdownItem,
  Review,
  ServiceRate,
  ServiceRequest,
  SubscriptionPlan,
  TimelineEntry,
  UserProfile,
  VerificationRequest,
} from "../../types";
import { pluralize } from "@/lib/format";

/** Columns selected for any provider card/profile. */
export const PROVIDER_SELECT = "*, provider_areas(areas(name, sort_order))" as const;

export type ProviderRow = Tables<"providers"> & {
  provider_areas: { areas: { name: string; sort_order: number } | null }[];
};

export function toProviderProfile(row: ProviderRow): ProviderProfile {
  const areas = (row.provider_areas ?? [])
    .map((pa) => pa.areas)
    .filter((a): a is { name: string; sort_order: number } => !!a)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((a) => a.name);

  return {
    id: row.id,
    userId: row.id,
    displayName: row.display_name,
    businessName: row.business_name,
    cnic: row.cnic_masked ?? "",
    category: row.category_id,
    skills: row.skills,
    experienceYears: row.experience_years,
    hourlyRate: row.hourly_rate,
    serviceAreas: areas,
    verificationStatus: row.verification_status,
    verifiedAt: row.verified_at,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    completedJobs: row.completed_jobs,
    isAvailable: row.is_available,
    isPromoted: row.is_promoted,
    subscriptionTier: row.subscription_tier,
    bio: row.bio,
    avatar: row.avatar_url ?? undefined,
  };
}

export function toUserProfile(row: Tables<"profiles">, areaName: string | null): UserProfile {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    fullName: row.full_name,
    phone: row.phone,
    areaId: row.area_id,
    city: areaName ?? "",
    district: "Swat",
    address: row.address ?? undefined,
    avatarUrl: row.avatar_url ?? undefined,
    createdAt: row.created_at,
    isActive: row.is_active,
  };
}

export function toCategory(row: Tables<"categories">, providerCount: number): Category {
  return {
    id: row.id,
    name: row.name,
    nameUrdu: row.name_urdu,
    namePashto: row.name_pashto,
    slug: row.id,
    icon: row.icon,
    description: row.description,
    popularTasks: row.popular_tasks,
    basePricePkr: row.base_price_pkr,
    visitChargePkr: row.visit_charge_pkr ?? 0,
    pricingUnit: row.pricing_unit ?? "visit charge",
    providerCount,
  };
}

export function toServiceRate(row: Tables<"service_rates">): ServiceRate {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    nameUrdu: row.name_urdu,
    pricePkr: row.price_pkr,
    unit: row.unit,
  };
}

export function toPlan(row: Tables<"subscription_plans">): SubscriptionPlan {
  return {
    id: row.id,
    name: row.name,
    pricePkr: row.price_pkr,
    billingCycle: row.billing_cycle,
    features: row.features,
    isPopular: row.is_popular,
    badge: row.badge,
  };
}

export function toServiceRequest(row: Tables<"jobs">, areaName: string): ServiceRequest {
  return {
    id: row.id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    category: row.category_id,
    areaId: row.area_id,
    area: areaName,
    requestedProviderId: row.requested_provider_id,
    title: row.title,
    description: row.description,
    urgency: row.urgency,
    preferredDate: row.preferred_date,
    preferredTimeSlot: row.preferred_time_slot,
    status: row.status,
    aiParsed: (row.ai_parsed as unknown as AIParsedIntent | null) ?? null,
    createdAt: row.created_at,
  };
}

export function toBreakdown(json: Json): QuoteBreakdownItem[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((line) => {
    if (!line || typeof line !== "object" || Array.isArray(line)) return [];
    const item = typeof line.item === "string" ? line.item : "";
    const cost = Number(line.cost);
    return item ? [{ item, cost: Number.isFinite(cost) ? cost : 0 }] : [];
  });
}

export function toQuotation(
  row: Tables<"quotes">,
  job: { title: string; area: string },
  provider: Pick<ProviderProfile, "displayName" | "businessName" | "rating" | "experienceYears"> | null
): Quotation {
  return {
    id: row.id,
    requestId: row.job_id,
    requestTitle: job.title,
    requestArea: job.area,
    providerId: row.provider_id,
    providerName: provider ? `${provider.displayName} (${provider.businessName})` : "Verified provider",
    providerRating: provider?.rating ?? 0,
    providerExperience: provider ? pluralize(provider.experienceYears, "year") : "",
    estimatedCost: row.estimated_cost,
    duration: row.duration,
    breakdown: toBreakdown(row.breakdown),
    note: row.note,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function toBooking(
  row: Tables<"bookings">,
  events: Tables<"booking_events">[],
  hasReview: boolean
): Booking {
  const timeline: TimelineEntry[] = events
    .filter((e) => e.booking_id === row.id)
    .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id)
    .map((e) => ({ status: e.status, timestamp: e.created_at, note: e.note }));

  return {
    id: row.id,
    requestId: row.job_id,
    quotationId: row.quote_id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address,
    providerId: row.provider_id,
    providerName: row.provider_name,
    providerPhone: row.provider_phone,
    category: row.category_id,
    totalAmount: row.total_amount,
    paymentMethod: row.payment_method,
    timeline,
    currentStatus: row.status,
    scheduledDate: row.scheduled_date,
    createdAt: row.created_at,
    hasReview,
  };
}

export function toReview(row: Tables<"reviews">): Review {
  return {
    id: row.id,
    bookingId: row.booking_id,
    providerId: row.provider_id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

export function toVerificationRequest(
  row: Tables<"verification_requests">,
  providerName: string
): VerificationRequest {
  return {
    id: row.id,
    providerProfileId: row.provider_id,
    providerName,
    cnicFrontUrl: row.cnic_front_path,
    cnicBackUrl: row.cnic_back_path,
    cnicNumber: row.cnic_number,
    skillProofUrl: row.skill_proof_path,
    status: row.status,
    submittedAt: row.submitted_at,
    reviewedAt: row.reviewed_at,
    reviewedBy: row.reviewed_by,
    adminNotes: row.admin_notes,
  };
}

export function toComplaint(row: Tables<"complaints">): Complaint {
  return {
    id: row.id,
    bookingId: row.booking_id,
    customerId: row.customer_id,
    providerId: row.provider_id,
    subject: row.subject,
    description: row.description,
    status: row.status,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
    resolvedAt: row.resolved_at,
  };
}

export function toFraudFlag(row: Tables<"fraud_flags">): FraudFlag {
  return {
    id: row.id,
    providerId: row.provider_id,
    severity: row.severity,
    flagType: row.flag_type,
    description: row.description,
    status: row.status,
    flaggedAt: row.flagged_at,
  };
}
