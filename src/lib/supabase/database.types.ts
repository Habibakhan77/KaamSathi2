/**
 * Database types for supabase-js, matching supabase/migrations.
 *
 * Written to the same shape `supabase gen types typescript` produces. After the
 * migrations are applied you can regenerate this file from the live schema:
 *
 *   npx supabase login
 *   npx supabase gen types typescript --project-id <project-ref> --schema public > src/lib/supabase/database.types.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamp = string;

export type Database = {
  __InternalSupabase: { PostgrestVersion: "12" };
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          name_urdu: string;
          name_pashto: string;
          icon: string;
          description: string;
          popular_tasks: string[];
          base_price_pkr: number;
          visit_charge_pkr: number;
          pricing_unit: string;
          sort_order: number;
          is_active: boolean;
          created_at: Timestamp;
        };
        Insert: {
          id: string;
          name: string;
          name_urdu?: string;
          name_pashto?: string;
          icon?: string;
          description?: string;
          popular_tasks?: string[];
          base_price_pkr?: number;
          visit_charge_pkr?: number;
          pricing_unit?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      service_rates: {
        Row: {
          id: number;
          category_id: string;
          name: string;
          name_urdu: string;
          price_pkr: number;
          unit: string;
          sort_order: number;
          is_active: boolean;
          created_at: Timestamp;
        };
        Insert: {
          id?: never;
          category_id: string;
          name: string;
          name_urdu?: string;
          price_pkr: number;
          unit?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["service_rates"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "service_rates_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      areas: {
        Row: {
          id: string;
          name: string;
          district: string;
          sort_order: number;
          is_active: boolean;
          created_at: Timestamp;
        };
        Insert: {
          id: string;
          name: string;
          district?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["areas"]["Insert"]>;
        Relationships: [];
      };
      subscription_plans: {
        Row: {
          id: Database["public"]["Enums"]["subscription_tier"];
          name: string;
          price_pkr: number;
          billing_cycle: string;
          badge: string;
          features: string[];
          is_popular: boolean;
          sort_order: number;
        };
        Insert: {
          id: Database["public"]["Enums"]["subscription_tier"];
          name: string;
          price_pkr?: number;
          billing_cycle: string;
          badge?: string;
          features?: string[];
          is_popular?: boolean;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["subscription_plans"]["Insert"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          role: Database["public"]["Enums"]["user_role"];
          full_name: string;
          phone: string;
          area_id: string | null;
          address: string | null;
          avatar_url: string | null;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: string;
          email: string;
          role?: Database["public"]["Enums"]["user_role"];
          full_name?: string;
          phone?: string;
          area_id?: string | null;
          address?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "profiles_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
        ];
      };
      providers: {
        Row: {
          id: string;
          display_name: string;
          business_name: string;
          category_id: string;
          skills: string[];
          experience_years: number;
          hourly_rate: number;
          bio: string;
          avatar_url: string | null;
          cnic_masked: string | null;
          verification_status: Database["public"]["Enums"]["verification_status"];
          verified_at: Timestamp | null;
          rating: number;
          review_count: number;
          completed_jobs: number;
          is_available: boolean;
          is_promoted: boolean;
          subscription_tier: Database["public"]["Enums"]["subscription_tier"];
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: string;
          display_name: string;
          business_name: string;
          category_id: string;
          skills?: string[];
          experience_years?: number;
          hourly_rate?: number;
          bio?: string;
          avatar_url?: string | null;
          cnic_masked?: string | null;
          verification_status?: Database["public"]["Enums"]["verification_status"];
          verified_at?: Timestamp | null;
          rating?: number;
          review_count?: number;
          completed_jobs?: number;
          is_available?: boolean;
          is_promoted?: boolean;
          subscription_tier?: Database["public"]["Enums"]["subscription_tier"];
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["providers"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "providers_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "providers_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      provider_areas: {
        Row: { provider_id: string; area_id: string };
        Insert: { provider_id: string; area_id: string };
        Update: { provider_id?: string; area_id?: string };
        Relationships: [
          {
            foreignKeyName: "provider_areas_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "provider_areas_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
        ];
      };
      jobs: {
        Row: {
          id: string;
          customer_id: string;
          customer_name: string;
          category_id: string;
          area_id: string;
          requested_provider_id: string | null;
          title: string;
          description: string;
          urgency: Database["public"]["Enums"]["urgency_level"];
          preferred_date: string | null;
          preferred_time_slot: string | null;
          status: Database["public"]["Enums"]["job_status"];
          ai_parsed: Json | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          customer_id: string;
          customer_name?: string;
          category_id: string;
          area_id: string;
          requested_provider_id?: string | null;
          title: string;
          description: string;
          urgency?: Database["public"]["Enums"]["urgency_level"];
          preferred_date?: string | null;
          preferred_time_slot?: string | null;
          status?: Database["public"]["Enums"]["job_status"];
          ai_parsed?: Json | null;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["jobs"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "jobs_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jobs_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      job_private: {
        Row: { job_id: string; customer_id: string; address: string; contact_phone: string };
        Insert: { job_id: string; customer_id: string; address?: string; contact_phone?: string };
        Update: Partial<Database["public"]["Tables"]["job_private"]["Insert"]>;
        Relationships: [];
      };
      quotes: {
        Row: {
          id: string;
          job_id: string;
          provider_id: string;
          estimated_cost: number;
          duration: string;
          breakdown: Json;
          note: string;
          status: Database["public"]["Enums"]["quote_status"];
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          job_id: string;
          provider_id: string;
          estimated_cost: number;
          duration: string;
          breakdown?: Json;
          note?: string;
          status?: Database["public"]["Enums"]["quote_status"];
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["quotes"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "quotes_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          },
        ];
      };
      bookings: {
        Row: {
          id: string;
          job_id: string;
          quote_id: string;
          customer_id: string;
          provider_id: string;
          category_id: string;
          customer_name: string;
          customer_phone: string;
          customer_address: string;
          provider_name: string;
          provider_phone: string;
          total_amount: number;
          payment_method: string;
          status: Database["public"]["Enums"]["job_status"];
          scheduled_date: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          job_id: string;
          quote_id: string;
          customer_id: string;
          provider_id: string;
          category_id: string;
          customer_name?: string;
          customer_phone?: string;
          customer_address?: string;
          provider_name?: string;
          provider_phone?: string;
          total_amount: number;
          payment_method?: string;
          status?: Database["public"]["Enums"]["job_status"];
          scheduled_date?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "bookings_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: true;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      booking_events: {
        Row: {
          id: number;
          booking_id: string;
          status: Database["public"]["Enums"]["job_status"];
          note: string;
          actor_id: string | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: never;
          booking_id: string;
          status: Database["public"]["Enums"]["job_status"];
          note?: string;
          actor_id?: string | null;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["booking_events"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "booking_events_booking_id_fkey";
            columns: ["booking_id"];
            isOneToOne: false;
            referencedRelation: "bookings";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          provider_id: string;
          customer_id: string;
          customer_name: string;
          rating: number;
          comment: string;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          booking_id: string;
          provider_id: string;
          customer_id: string;
          customer_name?: string;
          rating: number;
          comment: string;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Insert"]>;
        Relationships: [];
      };
      verification_requests: {
        Row: {
          id: string;
          provider_id: string;
          cnic_number: string;
          cnic_front_path: string | null;
          cnic_back_path: string | null;
          skill_proof_path: string | null;
          status: Database["public"]["Enums"]["verification_status"];
          submitted_at: Timestamp;
          reviewed_at: Timestamp | null;
          reviewed_by: string | null;
          admin_notes: string | null;
        };
        Insert: {
          id?: string;
          provider_id: string;
          cnic_number: string;
          cnic_front_path?: string | null;
          cnic_back_path?: string | null;
          skill_proof_path?: string | null;
          status?: Database["public"]["Enums"]["verification_status"];
          submitted_at?: Timestamp;
          reviewed_at?: Timestamp | null;
          reviewed_by?: string | null;
          admin_notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["verification_requests"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "verification_requests_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          },
        ];
      };
      complaints: {
        Row: {
          id: string;
          booking_id: string;
          customer_id: string;
          provider_id: string;
          subject: string;
          description: string;
          status: Database["public"]["Enums"]["complaint_status"];
          admin_notes: string | null;
          created_at: Timestamp;
          resolved_at: Timestamp | null;
        };
        Insert: {
          id?: string;
          booking_id: string;
          customer_id: string;
          provider_id: string;
          subject: string;
          description: string;
          status?: Database["public"]["Enums"]["complaint_status"];
          admin_notes?: string | null;
          created_at?: Timestamp;
          resolved_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["complaints"]["Insert"]>;
        Relationships: [];
      };
      fraud_flags: {
        Row: {
          id: string;
          provider_id: string | null;
          severity: Database["public"]["Enums"]["fraud_severity"];
          flag_type: string;
          description: string;
          status: Database["public"]["Enums"]["fraud_status"];
          flagged_at: Timestamp;
        };
        Insert: {
          id?: string;
          provider_id?: string | null;
          severity: Database["public"]["Enums"]["fraud_severity"];
          flag_type: string;
          description: string;
          status?: Database["public"]["Enums"]["fraud_status"];
          flagged_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["fraud_flags"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      category_provider_counts: {
        Row: { category_id: string | null; verified_count: number | null };
        Relationships: [];
      };
    };
    Functions: {
      current_user_role: { Args: never; Returns: Database["public"]["Enums"]["user_role"] };
      is_admin: { Args: never; Returns: boolean };
      category_booking_counts: { Args: never; Returns: { category_id: string; bookings: number }[] };
      create_job: {
        Args: {
          p_category_id: string;
          p_area_id: string;
          p_title: string;
          p_description: string;
          p_urgency: Database["public"]["Enums"]["urgency_level"];
          p_preferred_date: string | null;
          p_preferred_time_slot: string | null;
          p_address: string;
          p_contact_phone: string;
          p_requested_provider_id?: string | null;
          p_ai_parsed?: Json | null;
        };
        Returns: string;
      };
      submit_quote: {
        Args: { p_job_id: string; p_duration: string; p_breakdown: Json; p_note: string };
        Returns: string;
      };
      accept_quote: { Args: { p_quote_id: string }; Returns: string };
      update_booking_status: {
        Args: {
          p_booking_id: string;
          p_status: Database["public"]["Enums"]["job_status"];
          p_note?: string | null;
        };
        Returns: undefined;
      };
      submit_review: {
        Args: { p_booking_id: string; p_rating: number; p_comment: string };
        Returns: string;
      };
      file_complaint: {
        Args: { p_booking_id: string; p_subject: string; p_description: string };
        Returns: string;
      };
      resolve_complaint: { Args: { p_complaint_id: string; p_admin_notes: string }; Returns: undefined };
      submit_verification: {
        Args: {
          p_cnic_number: string;
          p_cnic_front_path?: string | null;
          p_cnic_back_path?: string | null;
          p_skill_proof_path?: string | null;
        };
        Returns: string;
      };
      review_verification: {
        Args: {
          p_request_id: string;
          p_status: Database["public"]["Enums"]["verification_status"];
          p_admin_notes?: string | null;
        };
        Returns: undefined;
      };
      set_subscription_tier: {
        Args: { p_tier: Database["public"]["Enums"]["subscription_tier"] };
        Returns: undefined;
      };
      set_fraud_flag_status: {
        Args: { p_flag_id: string; p_status: Database["public"]["Enums"]["fraud_status"] };
        Returns: undefined;
      };
    };
    Enums: {
      user_role: "customer" | "provider" | "admin";
      verification_status: "pending" | "approved" | "rejected";
      job_status:
        | "requested"
        | "quoted"
        | "accepted"
        | "on_the_way"
        | "in_progress"
        | "completed"
        | "cancelled";
      quote_status: "pending" | "accepted" | "rejected";
      urgency_level: "low" | "medium" | "high" | "emergency";
      subscription_tier: "basic" | "pro" | "elite";
      complaint_status: "pending" | "under_review" | "resolved";
      fraud_severity: "low" | "medium" | "high";
      fraud_status: "investigating" | "reviewed" | "blocked";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type Enums<T extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][T];
