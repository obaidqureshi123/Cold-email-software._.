"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchAllEmails, EmailRecord } from "@/lib/api";
import { EmailModal } from "@/components/EmailModal";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Search,
  Inbox,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const PAGE_SIZE = 50;

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "sent", label: "Sent" },
  { value: "waiting", label: "Waiting" },
  { value: "failed", label: "Not sent" },
  { value: "blocked by checks", label: "Blocked" },
  { value: "unsubscribed", label: "Unsubscribed" },
];

export default function SentEmailsPage() {
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [offset, setOffset] = useState(0);
  const [selectedEmail, setSelectedEmail] = useState<EmailRecord | null>(null);

  const loadEmails = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAllEmails(search, statusFilter, PAGE_SIZE, offset);
      setEmails(data.emails);
      setHasMore(data.hasMore);
      setLoadError(null);
    } catch (err) {
      console.error("Failed to load emails:", err);
      setLoadError(err instanceof Error ? err.message : "Failed to load emails.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, offset]);

  useEffect(() => {
    const handler = setTimeout(() => {
      loadEmails();
    }, 220);
    return () => clearTimeout(handler);
  }, [loadEmails]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Sent archive
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search and inspect every generated email, delivery state, and validation result.
          </p>
        </div>

        <button
          type="button"
          onClick={loadEmails}
          disabled={loading}
          className="btn-secondary px-3.5 py-2 text-xs sm:text-sm self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-500" : "text-slate-400"}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="glass-card p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setOffset(0);
              }}
              placeholder="Search by recipient email..."
              className="w-full input-surface rounded-xl pl-10 pr-9 py-2.5 text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setOffset(0);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(filter.value);
                    setOffset(0);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/25"
                      : "bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50/90 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200 text-sm"
        >
          {loadError}
        </div>
      )}

      {/* Emails Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/70 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-200/70 dark:border-slate-800/70">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Recipient</th>
                <th className="px-6 py-3.5 font-semibold">Business type</th>
                <th className="px-6 py-3.5 font-semibold">Service</th>
                <th className="px-6 py-3.5 font-semibold">Subject</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
                <th className="px-6 py-3.5 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {loading && emails.length === 0 ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-6 py-4">
                      <div className="h-5 rounded-lg bg-gradient-to-r from-slate-100 via-slate-200/60 to-slate-100 dark:from-slate-800 dark:via-slate-700/50 dark:to-slate-800 bg-[length:200%_100%] animate-shimmer" />
                    </td>
                  </tr>
                ))
              ) : emails.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 mx-auto flex items-center justify-center mb-3">
                      <Inbox className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">No emails found</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {search || statusFilter !== "all"
                        ? "Try clearing your search query or switching status filter."
                        : "Launch your first outreach batch from the Compose page."}
                    </p>
                  </td>
                </tr>
              ) : (
                emails.map((email) => (
                  <tr
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className="group hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4 font-mono text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                      {email.recipient}
                    </td>
                    <td className="px-6 py-4 capitalize text-slate-600 dark:text-slate-300">
                      {email.business_type}
                    </td>
                    <td className="px-6 py-4 capitalize">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {email.service}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-800 dark:text-slate-200 max-w-xs truncate">
                      {email.subject}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={email.status} />
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <span suppressHydrationWarning>
                          {new Date(email.sent_time || email.created_time).toLocaleString()}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors" />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => setOffset((current) => Math.max(0, current - PAGE_SIZE))}
          disabled={offset === 0 || loading}
          className="btn-secondary px-3.5 py-2 text-xs sm:text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums px-3 py-1.5 rounded-lg bg-white/70 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
          {emails.length ? `Showing ${offset + 1}–${offset + emails.length}` : "No results"}
        </span>

        <button
          type="button"
          onClick={() => setOffset((current) => current + PAGE_SIZE)}
          disabled={!hasMore || loading}
          className="btn-secondary px-3.5 py-2 text-xs sm:text-sm"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <EmailModal email={selectedEmail} onClose={() => setSelectedEmail(null)} />
    </div>
  );
}
