"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Star,
  FileText,
  DollarSign,
} from "lucide-react";
import { JobTracker } from "@/components/booking/JobTracker";
import { Booking, Quotation } from "@/lib/types";
import { apiGet, apiSend, initials } from "@/lib/api/client";
import { useMe } from "@/lib/api/hooks";

export default function CustomerDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [acceptingQuoteId, setAcceptingQuoteId] = useState<string | null>(null);

  const { me, error: meError } = useMe({ role: "customer" });
  const user = me?.user;

  useEffect(() => {
    if (!user) return;
    async function loadCustomerData() {
      try {
        const [bk, qt] = await Promise.all([
          apiGet<Booking[]>("/api/bookings"),
          apiGet<Quotation[]>("/api/quotes"),
        ]);
        setBookings(bk);
        setQuotations(qt);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCustomerData();
  }, [user]);

  const handleAcceptQuotation = async (quoteId: string) => {
    setAcceptingQuoteId(quoteId);
    try {
      const newBooking = await apiSend<Booking>("/api/bookings", "POST", {
        action: "accept_quote",
        quotationId: quoteId,
      });
      setBookings((prev) => [newBooking, ...prev]);
      // Accepting one quote closes the others on the same job.
      setQuotations((prev) => prev.filter((q) => q.requestId !== newBooking.requestId));
      alert("Quotation accepted! The technician has been notified to proceed.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to accept quotation.");
    } finally {
      setAcceptingQuoteId(null);
    }
  };

  const activeBooking = bookings.find(
    (b) => b.currentStatus !== "completed" && b.currentStatus !== "cancelled"
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {meError && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-medium">
          {meError}
        </div>
      )}

      {/* Top Banner */}
      <div className="rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#0A5C2E] text-white flex items-center justify-center font-heading font-black text-xl shadow-sm">
            {initials(user?.fullName ?? "")}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-extrabold text-xl text-[#151515] dark:text-[#F2F7F4]">
                {user?.fullName ?? "…"}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 text-xs font-bold">
                Customer Account
              </span>
            </div>
            <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
              {[user?.address, user?.city, "Swat"].filter(Boolean).join(", ")}
              {user?.phone ? ` • ${user.phone}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Link
            href="/customer/request"
            className="flex-1 md:flex-initial px-5 py-2.5 rounded-xl bg-[#0A5C2E] hover:bg-[#064A25] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post New Service Job</span>
          </Link>
          <Link
            href="/customer/bookings"
            className="px-4 py-2.5 rounded-xl border border-[#D8E4DC] dark:border-[#24382E] text-xs font-bold text-[#151515] dark:text-[#F2F7F4] hover:bg-black/5 dark:hover:bg-white/5"
          >
            All Bookings ({bookings.length})
          </Link>
        </div>
      </div>

      {/* Active Job Visual Tracker Highlight */}
      {activeBooking && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-extrabold text-lg text-[#151515] dark:text-[#F2F7F4] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              Active Ongoing Job Tracking
            </h2>
            <span className="text-xs font-mono font-bold text-[#0A5C2E] dark:text-[#1EB55E]">
              Booking ID: #{activeBooking.id}
            </span>
          </div>

          <JobTracker
            currentStatus={activeBooking.currentStatus}
            timeline={activeBooking.timeline}
            totalAmount={activeBooking.totalAmount}
            paymentMethod={activeBooking.paymentMethod}
            providerName={activeBooking.providerName}
            category={activeBooking.category}
          />
        </div>
      )}

      {/* Side-by-Side Quotation Comparison Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading font-extrabold text-lg text-[#151515] dark:text-[#F2F7F4]">
              Quotations Awaiting Your Decision ({quotations.length})
            </h2>
            <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
              Compare technician pricing, itemized breakdowns, and reviews side-by-side.
            </p>
          </div>
          {quotations[0] && (
            <span className="text-xs text-amber-700 dark:text-amber-400 font-bold">
              Job Request: {quotations[0].requestTitle} ({quotations[0].requestArea})
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quotations.map((quote) => (
            <div
              key={quote.id}
              className="p-6 rounded-3xl border-2 border-emerald-500/40 dark:border-emerald-600/40 bg-white dark:bg-[#111F18] shadow-card hover:shadow-cardHover transition-all space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-heading font-bold text-base text-[#151515] dark:text-[#F2F7F4]">
                      {quote.providerName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#3E4F47] dark:text-[#B8C9C0] mt-0.5">
                      <span className="flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {quote.providerRating}
                      </span>
                      <span>•</span>
                      <span>{quote.providerExperience}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">Total Bid</span>
                    <div className="text-xl font-black text-[#0A5C2E] dark:text-[#1EB55E]">
                      PKR {quote.estimatedCost}
                    </div>
                  </div>
                </div>

                {/* Itemized Cost Breakdown Table */}
                <div className="space-y-2 p-3.5 rounded-2xl bg-[#F7FAF8] dark:bg-[#0B1410] border border-[#D8E4DC] dark:border-[#24382E] text-xs">
                  <div className="font-bold text-[#151515] dark:text-[#F2F7F4] border-b border-[#D8E4DC] dark:border-[#24382E] pb-1.5 flex items-center justify-between">
                    <span>Transparent Cost Breakdown:</span>
                    <span>Est. Time: {quote.duration}</span>
                  </div>
                  <div className="space-y-1 pt-1">
                    {quote.breakdown.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-[#3E4F47] dark:text-[#B8C9C0]"
                      >
                        <span>{item.item}</span>
                        <strong className="text-[#151515] dark:text-[#F2F7F4]">
                          PKR {item.cost}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technician's Note */}
                <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0] italic bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900">
                  &ldquo;{quote.note}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-[#D8E4DC] dark:border-[#24382E] flex items-center justify-between gap-3">
                <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">
                  Payment: Cash on Completion
                </span>
                <button
                  onClick={() => handleAcceptQuotation(quote.id)}
                  disabled={acceptingQuoteId === quote.id}
                  className="px-5 py-2.5 rounded-xl bg-[#0A5C2E] hover:bg-[#064A25] text-white font-extrabold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  {acceptingQuoteId === quote.id ? "Confirming..." : "Accept Quotation"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
