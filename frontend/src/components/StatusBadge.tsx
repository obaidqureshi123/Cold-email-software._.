"use client";

import { CheckCircle2, Clock, AlertTriangle, ShieldAlert, Ban, Send } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const STATUS_MAP: Record<
  string,
  {
    label: string;
    classes: string;
    dotClasses: string;
    icon: typeof CheckCircle2;
    pulse?: boolean;
  }
> = {
  sent: {
    label: "Sent",
    classes:
      "bg-emerald-50/90 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25",
    dotClasses: "bg-emerald-500",
    icon: CheckCircle2,
  },
  waiting: {
    label: "Waiting",
    classes:
      "bg-amber-50/90 text-amber-700 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25",
    dotClasses: "bg-amber-500",
    icon: Clock,
  },
  sending: {
    label: "Sending",
    classes:
      "bg-indigo-50/90 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/25",
    dotClasses: "bg-indigo-500",
    icon: Send,
    pulse: true,
  },
  failed: {
    label: "Not sent",
    classes:
      "bg-rose-50/90 text-rose-700 border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/25",
    dotClasses: "bg-rose-500",
    icon: AlertTriangle,
  },
  "blocked by checks": {
    label: "Blocked by checks",
    classes:
      "bg-purple-50/90 text-purple-700 border-purple-200/80 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/25",
    dotClasses: "bg-purple-500",
    icon: ShieldAlert,
  },
  unsubscribed: {
    label: "Unsubscribed",
    classes:
      "bg-slate-100/90 text-slate-600 border-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700",
    dotClasses: "bg-slate-400",
    icon: Ban,
  },
};

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const config = STATUS_MAP[status];
  const padding = size === "md" ? "px-3 py-1 text-xs" : "px-2.5 py-0.5 text-xs";

  if (!config) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-medium border bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 ${padding}`}
      >
        {status}
      </span>
    );
  }

  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border whitespace-nowrap ${padding} ${config.classes} ${
        config.pulse ? "animate-pulse" : ""
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{config.label}</span>
    </span>
  );
}
