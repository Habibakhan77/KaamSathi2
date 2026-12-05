"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Wrench,
  ShieldCheck,
  Star,
  MapPin,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  Plus,
  Send,
} from "lucide-react";
import { pluralize } from "@/lib/format";
import { Booking, BookingStatus, ServiceRequest } from "@/lib/types";
import { apiGet, apiSend, initials, timeAgo } from "@/lib/api/client";
import { useCatalog, useMe } from "@/lib/api/hooks";

interface Lead {
  id: string;
  customer: string;
  area: string;
  category: string;
  title: string;
  urgency: string;
  time: string;
}

export default function ProviderDashboardPage() {
  const [activeJobs, setActiveJobs] = useState<Booking[]>([]);
  const [availableLeads, setAvailableLeads] = useState<Lead[]>([]);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<string | null>(null);

  const { me, error: meError } = useMe({ role: "provider" });
  const { catalog } = useCatalog();
  const provider = me?.provider ?? null;
  const user = me?.user ?? null;
  const stats = me?.stats;

  useEffect(() => {
    if (!provider) return;
    async function loadData() {
      try {
        const [bookings, leads] = await Promise.all([
          apiGet<Booking[]>("/api/bookings"),
          apiGet<ServiceRequest[]>("/api/jobs?view=leads"),
        ]);
        setActiveJobs(
          bookings.filter((b) => b.currentStatus !== "completed" && b.currentStatus !== "cancelled")
        );
        setAvailableLeads(
          leads.map((j) => ({
            id: j.id,
            customer: j.customerName,
            area: j.area,
            category: j.category,
            title: j.title,
            urgency: j.urgency,
            time: timeAgo(j.createdAt),
          }))
        );
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, [provider]);

  const categoryName = (id: string) => catalog?.categories.find((c) => c.id === id)?.name ?? id;
  const isVerified = provider?.verificationStatus === "approved";

  // Providers can only move a booking forward (the database enforces the same order).
  const STATUS_ORDER: BookingStatus[] = ["accepted", "on_the_way", "in_progress", "completed"];
  const canMoveTo = (current: BookingStatus, next: BookingStatus) => {
    const from = STATUS_ORDER.indexOf(current);
    return from !== -1 && STATUS_ORDER.indexOf(next) > from;
  };

  const handleUpdateStatus = async (bookingId: string, nextStatus: BookingStatus) => {
    setIsUpdatingStatus(bookingId);
    try {
      const updated = await apiSend<Booking>("/api/bookings", "PATCH", {
        bookingId,
        status: nextStatus,
        note: `Technician updated status to ${nextStatus.replace(/_/g, " ")}`,
      });
      setActiveJobs((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
      alert(`Job status updated to ${nextStatus.replace(/_/g, " ").toUpperCase()}! Customer notified.`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setIsUpdatingStatus(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {meError && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-medium">
          {meError}
        </div>
      )}

      {/* Provider Header Banner */}
      <div className="rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#0A5C2E] text-white flex items-center justify-center font-heading font-black text-xl shadow-sm">
            {initials(provider?.displayName ?? "")}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-extrabold text-xl text-[#151515] dark:text-[#F2F7F4]">
                {provider?.displayName ?? "…"}
              </h1>
              {isVerified ? (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-[#0A5C2E] dark:text-[#1EB55E] text-xs font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>CNIC Verified Ustad</span>
                </span>
              ) : provider ? (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Verification {provider.verificationStatus === "rejected" ? "Rejected" : "Pending"}
                  </span>
                </span>
              ) : null}
              {provider && provider.subscriptionTier !== "basic" && (
                <span className="px-2 py-0.5 rounded-full bg-[#F5A524] text-[#151515] text-[10px] font-black uppercase">
                  {provider.subscriptionTier} Partner
                </span>
              )}
            </div>
            <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
              {[provider?.businessName, provider?.serviceAreas.join(" & "), user?.phone]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Link
            href="/provider/verification"
            className="px-4 py-2.5 rounded-xl border border-[#D8E4DC] dark:border-[#24382E] text-xs font-bold text-[#151515] dark:text-[#F2F7F4] hover:bg-black/5 dark:hover:bg-white/5"
          >
            Verification Status
          </Link>
          <Link
            href="/provider/subscription"
            className="px-4 py-2.5 rounded-xl bg-[#0A5C2E] hover:bg-[#064A25] text-white font-extrabold text-xs shadow-md transition-all"
          >
            Subscription Plans
          </Link>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">Completed Jobs</span>
          <div className="text-2xl font-black text-[#151515] dark:text-[#F2F7F4]">
            {provider?.completedJobs ?? 0} Jobs
          </div>
          <span className="text-[11px] text-[#0A5C2E] dark:text-[#1EB55E] font-bold">
            100% in Swat Valley
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">Customer Rating</span>
          <div className="text-2xl font-black text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
            <Star className="w-6 h-6 fill-amber-500 text-amber-500" />
            <span>{provider?.rating ?? 0} / 5.0</span>
          </div>
          <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">
            {provider?.reviewCount
              ? `From ${pluralize(provider.reviewCount, "verified review")}`
              : "No reviews yet"}
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">Monthly Revenue</span>
          <div className="text-2xl font-black text-[#0A5C2E] dark:text-[#1EB55E]">
            PKR {(stats?.monthRevenue ?? 0).toLocaleString("en-PK")}
          </div>
          <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">
            Completed jobs this month (cash on completion)
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">Response Time</span>
          <div className="text-2xl font-black text-[#151515] dark:text-[#F2F7F4]">
            {stats?.avgResponseMinutes != null ? `${stats.avgResponseMinutes} mins` : "—"}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
            Average time to send a quote
          </span>
        </div>
      </div>

      {/* Active Jobs & Live Workflow Management */}
      <div className="space-y-4">
        <h2 className="font-heading font-extrabold text-lg text-[#151515] dark:text-[#F2F7F4]">
          Assigned Active Jobs ({activeJobs.length})
        </h2>

        {activeJobs.map((job) => (
          <div
            key={job.id}
            className="p-6 rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] shadow-card space-y-5"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#D8E4DC] dark:border-[#24382E] pb-4">
              <div>
                <span className="text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] uppercase tracking-wider">
                  Active On-Site Job
                </span>
                <h3 className="font-heading font-bold text-base text-[#151515] dark:text-[#F2F7F4]">
                  {job.customerName} — {job.customerAddress}
                </h3>
                <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
                  Phone: {job.customerPhone} • Agreed Quote: PKR {job.totalAmount}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-[#0A5C2E] dark:bg-emerald-950 dark:text-[#1EB55E]">
                  Status: {job.currentStatus.replace(/_/g, " ").toUpperCase()}
                </span>
              </div>
            </div>

            {/* Status Update Quick Buttons */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#151515] dark:text-[#F2F7F4]">
                Update Job Status for Customer:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleUpdateStatus(job.id, "on_the_way")}
                  disabled={!canMoveTo(job.currentStatus, "on_the_way") || isUpdatingStatus === job.id}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[#D8E4DC] dark:border-[#24382E] hover:bg-emerald-50 dark:hover:bg-emerald-950 disabled:opacity-40"
                >
                  🚀 I Am On The Way
                </button>
                <button
                  onClick={() => handleUpdateStatus(job.id, "in_progress")}
                  disabled={!canMoveTo(job.currentStatus, "in_progress") || isUpdatingStatus === job.id}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[#D8E4DC] dark:border-[#24382E] hover:bg-emerald-50 dark:hover:bg-emerald-950 disabled:opacity-40"
                >
                  🔧 Started Work
                </button>
                <button
                  onClick={() => handleUpdateStatus(job.id, "completed")}
                  disabled={!canMoveTo(job.currentStatus, "completed") || isUpdatingStatus === job.id}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-[#0A5C2E] text-white hover:bg-[#064A25] shadow-sm disabled:opacity-40"
                >
                  ✅ Mark Work Completed &amp; Collect Cash
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Available Job Leads in Swat */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading font-extrabold text-lg text-[#151515] dark:text-[#F2F7F4]">
              New Job Leads in Swat ({availableLeads.length})
            </h2>
            <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
              Incoming service requests broadcasted by customers in your trade area.
            </p>
          </div>
          <span className="text-xs text-[#0A5C2E] dark:text-[#1EB55E] font-bold">
            Live Feed (Auto-Updating)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableLeads.map((lead) => (
            <div
              key={lead.id}
              className="p-5 rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] shadow-sm space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-[#0A5C2E] dark:text-[#1EB55E]">
                    {lead.area}
                  </span>
                  <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">
                    {lead.time}
                  </span>
                </div>
                <h4 className="font-heading font-bold text-sm text-[#151515] dark:text-[#F2F7F4]">
                  {lead.title}
                </h4>
                <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
                  Customer: <strong>{lead.customer}</strong> • Trade: {categoryName(lead.category)}
                </p>
              </div>

              <div className="pt-2 border-t border-[#D8E4DC] dark:border-[#24382E] flex justify-end">
                <Link
                  href={`/provider/quotes?requestId=${lead.id}`}
                  className="px-4 py-2 rounded-xl bg-[#0A5C2E] hover:bg-[#064A25] text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Itemized Quote</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
