"use client";

import { useEffect, useState, useCallback } from "react";
import {
  fetchStats,
  fetchCampaigns,
  fetchLatestEmails,
  retryProblemEmails,
  ReportStats,
  Campaign,
  EmailRecord,
} from "@/lib/api";
import { EmailModal } from "@/components/EmailModal";
import { StatusBadge } from "@/components/StatusBadge";
import {
  RotateCcw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Ban,
  Gauge,
  Layers,
  Info,
  RefreshCw,
  ChevronRight,
  Activity,
} from "lucide-react";

export default function ReportPage() {
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [latestEmails, setLatestEmails] = useState<EmailRecord[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailRecord | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [retryMessage, setRetryMessage] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setLastRefreshed(new Date());
  }, []);

  const loadData = useCallback(async (manual = false) => {
    try {
      if (manual) setRefreshing(true);
      const [s, c, l] = await Promise.all([
        fetchStats(),
        fetchCampaigns(),
        fetchLatestEmails(20),
      ]);
      setStats(s);
      setCampaigns(c);
      setLatestEmails(l);
      setLastRefreshed(new Date());
      setLoadError(null);
    } catch (err) {
      console.error("Auto refresh error:", err);
      setLoadError(err instanceof Error ? err.message : "Could not load report data.");
    } finally {
      if (manual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      loadData();
    }, 3000);
    return () => clearInterval(timer);
  }, [loadData]);

  const handleRetryAll = async () => {
    try {
      setRetrying(true);
      setRetryMessage(null);
      const res = await retryProblemEmails();
      setRetryMessage(res.message);
      await loadData();
      setTimeout(() => setRetryMessage(null), 5000);
    } catch (err: unknown) {
      setRetryMessage(err instanceof Error ? err.message : "Failed to retry problem emails.");
    } finally {
      setRetrying(false);
    }
  };

  const dailyLimit = stats?.daily_limit ?? 400;
  const sent24h = stats?.sent_last_24h ?? 0;
  const quotaPct = dailyLimit > 0 ? Math.min(100, Math.round((sent24h / dailyLimit) * 100)) : 0;
  const remainingDaily = Math.max(0, dailyLimit - sent24h);
  const problemCount = (stats?.not_sent ?? 0) + (stats?.blocked_by_checks ?? 0);

  const totalAllStatuses =
    (stats?.sent ?? 0) +
    (stats?.waiting ?? 0) +
    (stats?.not_sent ?? 0) +
    (stats?.blocked_by_checks ?? 0) +
    (stats?.unsubscribed ?? 0);

  const kpiCards = [
    {
      label: "Sent",
      value: stats?.sent ?? 0,
      sub: "Delivered via SMTP",
      icon: CheckCircle2,
      iconClass: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15",
      accentClass: "bg-emerald-500",
    },
    {
      label: "Waiting",
      value: stats?.waiting ?? 0,
      sub: "In sending queue",
      icon: Clock,
      iconClass: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15",
      accentClass: "bg-amber-500",
    },
    {
      label: "Not sent",
      value: stats?.not_sent ?? 0,
      sub: "SMTP or network errors",
      icon: AlertTriangle,
      iconClass: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15",
      accentClass: "bg-rose-500",
    },
    {
      label: "Blocked by checks",
      value: stats?.blocked_by_checks ?? 0,
      sub: "Failed Python guardrails",
      icon: ShieldAlert,
      iconClass: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/15",
      accentClass: "bg-purple-500",
    },
    {
      label: "Unsubscribed",
      value: stats?.unsubscribed ?? 0,
      sub: "Suppressed permanently",
      icon: Ban,
      iconClass: "text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800",
      accentClass: "bg-slate-400",
    },
  ];

  return (
    <div className="space-y-7 animate-fade-up">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Campaign telemetry
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Live
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
            <span>Auto-syncs every 3 seconds</span>
            <span>&bull;</span>
            <span suppressHydrationWarning className="font-mono text-xs">
              {mounted && lastRefreshed ? `Updated ${lastRefreshed.toLocaleTimeString()}` : "Connecting..."}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="btn-secondary px-3.5 py-2.5 text-xs sm:text-sm"
            title="Refresh now"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-indigo-500" : "text-slate-400"}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleRetryAll}
            disabled={retrying}
            className="btn-primary px-4 py-2.5 text-xs sm:text-sm"
          >
            <RotateCcw className={`w-4 h-4 ${retrying ? "animate-spin" : ""}`} />
            <span>{retrying ? "Retrying..." : "Retry all problems"}</span>
            {problemCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-md bg-white/20 text-[11px] font-bold tabular-nums">
                {problemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50/90 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200 text-sm"
        >
          Could not refresh report data: {loadError}
        </div>
      )}

      {retryMessage && (
        <div className="p-4 rounded-2xl bg-indigo-50/90 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-900 dark:text-indigo-200 text-sm flex items-center gap-2.5 animate-fade-up">
          <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>{retryMessage}</span>
        </div>
      )}

      {/* Bento KPI Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Rolling 24h Quota Featured Card */}
        <div className="xl:col-span-4 glass-card p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                24-Hour Rolling Quota
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
                  {sent24h}
                </span>
                <span className="text-sm font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                  / {dailyLimit}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Gauge className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                {remainingDaily} sends remaining today
              </span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">{quotaPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-500"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 5 Status Metric Cards */}
        <div className="xl:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="glass-card p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <span className={`absolute inset-x-0 top-0 h-0.5 ${card.accentClass} opacity-80`} />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 leading-tight">
                    {card.label}
                  </span>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${card.iconClass}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="mt-4">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight block">
                    {card.value}
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 block mt-1 leading-tight">
                    {card.sub}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall Delivery Mix Bar */}
      {totalAllStatuses > 0 && (
        <div className="glass-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-500" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Overall Delivery Breakdown ({totalAllStatuses} total records)
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Sent
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Waiting
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Failed / Blocked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-400" /> Unsubscribed
              </span>
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${((stats?.sent ?? 0) / totalAllStatuses) * 100}%` }}
            />
            <div
              className="bg-amber-400 h-full transition-all duration-500"
              style={{ width: `${((stats?.waiting ?? 0) / totalAllStatuses) * 100}%` }}
            />
            <div
              className="bg-rose-500 h-full transition-all duration-500"
              style={{ width: `${(problemCount / totalAllStatuses) * 100}%` }}
            />
            <div
              className="bg-slate-400 h-full transition-all duration-500"
              style={{ width: `${((stats?.unsubscribed ?? 0) / totalAllStatuses) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Table 1: Batches */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 text-indigo-500" />
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">Campaign Batches</h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
            {campaigns.length} {campaigns.length === 1 ? "batch" : "batches"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/70 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-200/70 dark:border-slate-800/70">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Batch</th>
                <th className="px-6 py-3.5 font-semibold">Business type</th>
                <th className="px-6 py-3.5 font-semibold">Service</th>
                <th className="px-6 py-3.5 font-semibold">Total</th>
                <th className="px-6 py-3.5 font-semibold">Progress</th>
                <th className="px-6 py-3.5 font-semibold text-right">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-400 dark:text-slate-500">
                    No batches created yet. Head to Compose to launch your first campaign.
                  </td>
                </tr>
              ) : (
                campaigns.map((batch) => (
                  <tr
                    key={batch.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        #{batch.id}
                      </span>
                    </td>
                    <td className="px-6 py-4 capitalize font-medium text-slate-800 dark:text-slate-200">
                      {batch.business_type}
                    </td>
                    <td className="px-6 py-4 capitalize text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-50/80 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                        {batch.service}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white tabular-nums">
                      {batch.total_emails}
                    </td>
                    <td className="px-6 py-4 min-w-[220px]">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {batch.sent_count} / {batch.total_emails} sent
                          </span>
                          <span className="font-semibold text-slate-500 dark:text-slate-400">
                            {batch.progress_percentage}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                          <div
                            className="bg-emerald-500 h-full transition-all duration-300"
                            style={{ width: `${(batch.sent_count / Math.max(1, batch.total_emails)) * 100}%` }}
                          />
                          <div
                            className="bg-amber-400 h-full transition-all duration-300"
                            style={{ width: `${(batch.waiting_count / Math.max(1, batch.total_emails)) * 100}%` }}
                          />
                          <div
                            className="bg-indigo-500 h-full transition-all duration-300"
                            style={{ width: `${(batch.sending_count / Math.max(1, batch.total_emails)) * 100}%` }}
                          />
                          <div
                            className="bg-rose-500 h-full transition-all duration-300"
                            style={{
                              width: `${((batch.failed_count + batch.blocked_count) / Math.max(1, batch.total_emails)) * 100}%`,
                            }}
                          />
                          <div
                            className="bg-slate-400 h-full transition-all duration-300"
                            style={{
                              width: `${(batch.unsubscribed_count / Math.max(1, batch.total_emails)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td suppressHydrationWarning className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500 text-right whitespace-nowrap">
                      {mounted ? new Date(batch.created_time).toLocaleString() : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Table 2: Latest Emails */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/60 dark:bg-slate-950/50">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">Latest 20 emails</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any row to inspect the generated copy and error diagnostics.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/70 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-200/70 dark:border-slate-800/70">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Recipient</th>
                <th className="px-6 py-3.5 font-semibold">Service</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
                <th className="px-6 py-3.5 font-semibold">Diagnostics</th>
                <th className="px-6 py-3.5 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {latestEmails.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400 dark:text-slate-500">
                    No emails in history yet.
                  </td>
                </tr>
              ) : (
                latestEmails.map((email) => (
                  <tr
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className="group hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100 font-mono text-xs sm:text-sm">
                        {email.recipient}
                      </div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 capitalize mt-0.5">
                        {email.business_type}
                      </div>
                    </td>
                    <td className="px-6 py-4 capitalize text-slate-700 dark:text-slate-300">{email.service}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={email.status} />
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate text-xs">
                      {email.error_reason ? (
                        <span className="text-rose-600 dark:text-rose-400 font-mono">{email.error_reason}</span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <span suppressHydrationWarning>
                          {mounted ? new Date(email.created_time).toLocaleTimeString() : ""}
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

      <EmailModal email={selectedEmail} onClose={() => setSelectedEmail(null)} />
    </div>
  );
}
