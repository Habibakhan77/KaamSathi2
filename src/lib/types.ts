/**
 * App-facing domain types (camelCase). Rows from Supabase are mapped into
 * these in src/lib/supabase/queries/mappers.ts, so pages never depend on the
 * database column names directly.
 */
import type { Enums } from "./supabase/database.types";

export type UserRole = Enums<"user_role">;
export type VerificationStatus = Enums<"verification_status">;
export type BookingStatus = Enums<"job_status">;
export type SubscriptionTier = Enums<"subscription_tier">;
export type Urgency = Enums<"urgency_level">;

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone: string;
  areaId: string | null;
  /** Display name of the user's area (e.g. "Mingora"), or "" if not set. */
  city: string;
  district: string;
  address?: string;
  avatarUrl?: string;
  createdAt: string;
  isActive: boolean;
}

export interface ProviderProfile {
  id: string;
  /** Same as `id`: a provider row shares its id with the user's profile. */
  userId: string;
  displayName: string;
  businessName: string;
  /** Masked CNIC (e.g. 15602-*******-1) once verified, otherwise "". */
  cnic: string;
  category: string;
  skills: string[];
  experienceYears: number;
  hourlyRate: number;
  /** Area display names, e.g. ["Mingora", "Saidu Sharif"]. */
  serviceAreas: string[];
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  isAvailable: boolean;
  isPromoted: boolean;
  subscriptionTier: SubscriptionTier;
  bio: string;
  avatar?: string;
}

export interface Category {
  id: string;
  name: string;
  nameUrdu: string;
  namePashto: string;
  slug: string;
  icon: string;
  description: string;
  popularTasks: string[];
  basePricePkr: number;
  /** Charged for the inspection visit; 0 when the service has none (e.g. Nanny). */
  visitChargePkr: number;
  /** How the headline price is quoted: "visit charge", "per hour", … */
  pricingUnit: string;
  /** Number of approved providers in this category (from the database). */
  providerCount: number;
}

/** One fixed labour rate shown on a service page. */
export interface ServiceRate {
  id: number;
  categoryId: string;
  name: string;
  nameUrdu: string;
  pricePkr: number;
  /** e.g. "per point", "per hour", "per sq ft". */
  unit: string;
}

/** A service page's data: the category and its labour rates. */
export interface ServiceDetail {
  category: Category;
  rates: ServiceRate[];
}

/** A card in the homepage "Most Booked Services" row. */
export interface MostBookedService {
  category: Category;
  /** Headline "from" price: the visit charge, or the lowest rate when there is none. */
  fromPricePkr: number;
  /** Shown after the price: "visit charge", "hour", … */
  priceLabel: string;
  /** Optional small badge, e.g. "Monthly plan". */
  badge: string | null;
  bookings: number;
}

export interface Area {
  id: string;
  name: string;
}

export interface VerificationRequest {
  id: string;
  providerProfileId: string;
  providerName: string;
  cnicFrontUrl: string | null;
  cnicBackUrl: string | null;
  cnicNumber: string;
  skillProofUrl: string | null;
  status: VerificationStatus;
  submittedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  adminNotes: string | null;
}

export interface AIParsedIntent {
  category: string;
  location: string;
  urgency: Urgency;
  detectedSymptoms: string[];
  recommendedQuestions: string[];
  missingDetails?: string[];
  confidenceScore?: number;
}

export interface ServiceRequest {
  id: string;
  customerId: string;
  customerName: string;
  category: string;
  areaId: string;
  /** Area display name. */
  area: string;
  requestedProviderId: string | null;
  title: string;
  description: string;
  urgency: Urgency;
  preferredDate: string | null;
  preferredTimeSlot: string | null;
  status: BookingStatus;
  aiParsed?: AIParsedIntent | null;
  createdAt: string;
}

export interface QuoteBreakdownItem {
  item: string;
  cost: number;
}

export interface Quotation {
  id: string;
  requestId: string;
  requestTitle: string;
  requestArea: string;
  providerId: string;
  providerName: string;
  providerRating: number;
  providerExperience: string;
  estimatedCost: number;
  duration: string;
  breakdown: QuoteBreakdownItem[];
  note: string;
  status: Enums<"quote_status">;
  createdAt: string;
}

export interface TimelineEntry {
  status: BookingStatus;
  timestamp: string;
  note: string;
}

export interface Booking {
  id: string;
  requestId: string;
  quotationId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  providerId: string;
  providerName: string;
  providerPhone: string;
  category: string;
  totalAmount: number;
  paymentMethod: string;
  timeline: TimelineEntry[];
  currentStatus: BookingStatus;
  scheduledDate: string | null;
  createdAt: string;
  hasReview: boolean;
}

export interface Review {
  id: string;
  bookingId: string;
  providerId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  bookingId: string;
  customerId: string;
  providerId: string;
  subject: string;
  description: string;
  status: Enums<"complaint_status">;
  adminNotes?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface FraudFlag {
  id: string;
  providerId?: string | null;
  severity: Enums<"fraud_severity">;
  flagType: string;
  description: string;
  status: Enums<"fraud_status">;
  flaggedAt: string;
}

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  pricePkr: number;
  billingCycle: string;
  features: string[];
  isPopular: boolean;
  badge: string;
}
