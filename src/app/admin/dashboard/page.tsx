"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  DollarSign,
  TrendingUp,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { VerificationRequest, FraudFlag, Complaint } from "@/lib/types";
import type { AdminOverview } from "@/lib/supabase/queries/admin";
import { apiGet, apiSend } from "@/lib/api/client";
import { useMe } from "@/lib/api/hooks";

export default function AdminDashboardPage() {
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [fraudFlags, setFraudFlags] = useState<FraudFlag[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [activeTab, setActiveTab] = useState<"verifications" | "fraud" | "complaints">("verifications");
  const [isLoading, setIsLoading] = useState(true);

  const [counts, setCounts] = useState({ registeredUsers: 0, verifiedProviders: 0, pendingVerifications: 0 });
  const { me, error: meError } = useMe({ role: "admin" });

  const applyOverview = useCallback((o: AdminOverview) => {
    setVerifications(o.verifications);
    setFraudFlags(o.fraudFlags);
    setComplaints(o.complaints);
    setCounts({
      registeredUsers: o.registeredUsers,
      verifiedProviders: o.verifiedProviders,
      pendingVerifications: o.pendingVerifications,
    });
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      applyOverview(await apiGet<AdminOverview>("/api/admin"));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [applyOverview]);

  useEffect(() => {
    if (me?.user?.role === "admin") loadAdminData();
  }, [me, loadAdminData]);

  const handleApproveVerification = async (id: string) => {
    try {
      await apiSend("/api/providers", "PATCH", { action: "review_verification", requestId: id, status: "approved" });
      await loadAdminData();
      alert("Provider verified! The verified green badge has been assigned.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not approve this provider.");
    }
  };

  const handleRejectVerification = async (id: string) => {
    const reason = prompt("Enter rejection reason for the technician:", "CNIC image blurry or invalid skill document.");
    if (!reason) return;
    try {
      await apiSend("/api/providers", "PATCH", {
        action: "review_verification",
        requestId: id,
        status: "rejected",
        adminNotes: reason,
      });
      await loadAdminData();
      alert("Application marked rejected with audit explanation.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not reject this application.");
    }
  };

  const handleFraudAction = async (flagId: string, status: "reviewed" | "blocked") => {
    try {
      applyOverview(await apiSend<AdminOverview>("/api/admin", "PATCH", { action: "fraud_status", flagId, status }));
      alert(status === "blocked" ? "Provider associated with this flag has been suspended." : "Fraud flag dismissed by administrator.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not update this flag.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {meError && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-medium">
          {meError}
        </div>
      )}

      {/* Admin Header */}
      <div className="rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#0A5C2E] text-white flex items-center justify-center font-heading font-black text-xl shadow-sm">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-extrabold text-xl text-[#151515] dark:text-[#F2F7F4]">
                University of Swat — Capstone Administration
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 text-xs font-bold">
                Admin Console
              </span>
            </div>
            <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
              Supervised by Muhammad Hamza | Habiba Khan &amp; Laiba Khaist • Department of CS &amp; SE
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/docs"
            className="px-4 py-2.5 rounded-xl bg-[#0A5C2E] hover:bg-[#064A25] text-white text-xs font-bold shadow-sm"
          >
            Viva Documentation &amp; SRS
          </Link>
        </div>
      </div>

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">Registered Users</span>
          <div className="text-2xl font-black text-[#151515] dark:text-[#F2F7F4]">
            {counts.registeredUsers} Users
          </div>
          <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">
            Customers, Ustads &amp; admins
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">Verified Ustads</span>
          <div className="text-2xl font-black text-[#0A5C2E] dark:text-[#1EB55E]">
            {counts.verifiedProviders} Verified
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
            CNIC + VTI Audited
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">Pending Audits</span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {counts.pendingVerifications} Pending
          </div>
          <span className="text-[11px] text-amber-700 dark:text-amber-300 font-bold">
            Action required
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-1">
          <span className="text-xs text-[#3E4F47] dark:text-[#B8C9C0]">AI Fraud Alerts</span>
          <div className="text-2xl font-black text-red-600 dark:text-red-400">
            {fraudFlags.length} Flagged
          </div>
          <span className="text-[11px] text-red-600 dark:text-red-400 font-bold">
            Duplicate CNIC &amp; Price Anomaly
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#D8E4DC] dark:border-[#24382E] gap-2">
        <button
          onClick={() => setActiveTab("verifications")}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            activeTab === "verifications"
              ? "border-[#0A5C2E] text-[#0A5C2E] dark:text-[#1EB55E]"
              : "border-transparent text-[#3E4F47] dark:text-[#B8C9C0]"
          }`}
        >
          Provider Verification Queue ({verifications.length})
        </button>
        <button
          onClick={() => setActiveTab("fraud")}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            activeTab === "fraud"
              ? "border-red-600 text-red-600"
              : "border-transparent text-[#3E4F47] dark:text-[#B8C9C0]"
          }`}
        >
          AI-Assisted Fraud Alerts ({fraudFlags.length})
        </button>
        <button
          onClick={() => setActiveTab("complaints")}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            activeTab === "complaints"
              ? "border-[#0A5C2E] text-[#0A5C2E] dark:text-[#1EB55E]"
              : "border-transparent text-[#3E4F47] dark:text-[#B8C9C0]"
          }`}
        >
          Dispute Resolution ({complaints.length})
        </button>
      </div>

      {/* Tab 1: Verification Queue */}
      {activeTab === "verifications" && (
        <div className="space-y-4">
          <h3 className="font-heading font-extrabold text-base text-[#151515] dark:text-[#F2F7F4]">
            Technician Verification Audit Queue
          </h3>
          <div className="space-y-3">
            {verifications.map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-[#151515] dark:text-[#F2F7F4]">
                      {req.providerName}
                    </strong>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        req.status === "approved"
                          ? "bg-emerald-100 text-[#0A5C2E] dark:bg-emerald-950 dark:text-[#1EB55E]"
                          : req.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="text-[#3E4F47] dark:text-[#B8C9C0]">
                    CNIC: <span className="font-mono font-bold">{req.cnicNumber}</span> • Submitted:{" "}
                    {new Date(req.submittedAt).toLocaleDateString()}
                  </div>
                  {req.adminNotes && (
                    <p className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0] italic">
                      Audit Notes: &ldquo;{req.adminNotes}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  {req.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleApproveVerification(req.id)}
                        className="px-4 py-2 rounded-xl bg-[#0A5C2E] hover:bg-[#064A25] text-white font-extrabold text-xs shadow-sm flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Badge</span>
                      </button>
                      <button
                        onClick={() => handleRejectVerification(req.id)}
                        className="px-4 py-2 rounded-xl border border-red-300 text-red-600 font-bold text-xs hover:bg-red-50 flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Fraud Flags */}
      {activeTab === "fraud" && (
        <div className="space-y-4">
          <h3 className="font-heading font-extrabold text-base text-red-600 dark:text-red-400 flex items-center gap-1.5">
            <AlertTriangle className="w-5 h-5" />
            <span>AI-Assisted Fraud &amp; Price Anomaly Engine Alerts</span>
          </h3>

          <div className="space-y-3">
            {fraudFlags.map((flag) => (
              <div
                key={flag.id}
                className="p-5 rounded-3xl border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20 shadow-sm space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase">
                      Severity: {flag.severity}
                    </span>
                    <strong className="text-red-900 dark:text-red-200 uppercase font-mono">
                      {flag.flagType.replace(/_/g, " ")}
                    </strong>
                  </div>
                  <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">
                    Flagged: {new Date(flag.flaggedAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-red-800 dark:text-red-300 leading-relaxed font-medium">
                  {flag.description}
                </p>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    onClick={() => handleFraudAction(flag.id, "reviewed")}
                    className="px-3 py-1.5 rounded-xl border border-red-300 text-red-700 font-bold text-[11px]"
                  >
                    Dismiss Flag
                  </button>
                  <button
                    onClick={() => handleFraudAction(flag.id, "blocked")}
                    className="px-3 py-1.5 rounded-xl bg-red-600 text-white font-extrabold text-[11px]"
                  >
                    Confirm Suspension
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Complaints */}
      {activeTab === "complaints" && (
        <div className="space-y-4">
          <h3 className="font-heading font-extrabold text-base text-[#151515] dark:text-[#F2F7F4]">
            Dispute &amp; Complaint Management
          </h3>

          <div className="space-y-3">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] shadow-sm space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-[#151515] dark:text-[#F2F7F4]">
                    {c.subject}
                  </strong>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#0A5C2E] font-bold capitalize">
                    {c.status}
                  </span>
                </div>
                <p className="text-[#3E4F47] dark:text-[#B8C9C0] leading-relaxed">
                  {c.description}
                </p>
                {c.adminNotes && (
                  <div className="p-3 rounded-2xl bg-[#F7FAF8] dark:bg-[#0B1410] border border-[#D8E4DC] dark:border-[#24382E]">
                    <span className="font-bold text-[#151515] dark:text-[#F2F7F4]">
                      Mediation Resolution:
                    </span>{" "}
                    <span className="text-[#3E4F47] dark:text-[#B8C9C0]">{c.adminNotes}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
