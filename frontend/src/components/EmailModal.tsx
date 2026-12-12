"use client";

import { useEffect, useState } from "react";
import { EmailRecord } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import {
  X,
  AlertTriangle,
  Copy,
  Check,
  Building2,
  Layers,
  Clock,
  Send,
  Repeat,
  Mail,
} from "lucide-react";

interface EmailModalProps {
  email: EmailRecord | null;
  onClose: () => void;
}

export function EmailModal({ email, onClose }: EmailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!email) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [email, onClose]);

  if (!email) return null;

  const handleCopy = () => {
    if (email.body) {
      navigator.clipboard.writeText(email.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const wordCount = email.body ? email.body.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
    >
      <div
        className="glass-card max-w-2xl w-full overflow-hidden animate-fade-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 id="email-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                  Email Inspector
                </h3>
                <StatusBadge status={email.status} size="sm" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Record #{email.id} &bull; Batch #{email.campaign_id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl p-2 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm glass-panel p-4">
            <div className="sm:col-span-2 pb-3 border-b border-slate-200/70 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Recipient
                </span>
                <span className="font-semibold text-slate-900 dark:text-white break-all font-mono text-xs sm:text-sm">
                  {email.recipient}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 self-start sm:self-auto shrink-0">
                <Repeat className="w-3 h-3 text-slate-400" />
                {email.attempts} {email.attempts === 1 ? "attempt" : "attempts"}
              </span>
            </div>

            <div className="sm:col-span-2">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Subject Line
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{email.subject}</span>
            </div>

            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Business type
                </span>
                <span className="capitalize text-slate-700 dark:text-slate-200 font-medium">
                  {email.business_type}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Layers className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Service pitch
                </span>
                <span className="capitalize text-slate-700 dark:text-slate-200 font-medium">{email.service}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Created time
                </span>
                <span suppressHydrationWarning className="text-slate-600 dark:text-slate-300 text-xs">
                  {new Date(email.created_time).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Send className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Sent time
                </span>
                <span suppressHydrationWarning className="text-slate-600 dark:text-slate-300 text-xs">
                  {email.sent_time ? new Date(email.sent_time).toLocaleString() : "Not sent yet"}
                </span>
              </div>
            </div>
          </div>

          {/* Error Details If Failed, Blocked, or Unsubscribed */}
          {email.error_reason && (
            <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/90 dark:bg-rose-500/10 text-rose-900 dark:text-rose-200 text-sm space-y-2.5">
              <div className="flex items-center gap-2 font-semibold text-rose-800 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Diagnostics &amp; Remediation</span>
              </div>
              <p className="text-rose-700 dark:text-rose-200 font-mono text-xs bg-white/80 dark:bg-slate-950/60 p-3 rounded-lg border border-rose-200/70 dark:border-rose-500/20 whitespace-pre-wrap">
                {email.error_reason}
              </p>
              <p className="text-xs text-rose-800 dark:text-rose-300/90 leading-relaxed">
                <strong>Recommended action:</strong>{" "}
                {email.status === "unsubscribed"
                  ? "This address has opted out and is permanently suppressed from future campaign emails."
                  : email.status === "blocked by checks"
                  ? "The AI could not pass all Python validation rules within 3 attempts. Click 'Retry all problems' on the Live Report page to regenerate."
                  : "Verify SMTP and Gemini API credentials in backend/.env, check network connectivity, or click 'Retry all problems' on the Live Report page."}
              </p>
            </div>
          )}

          {/* Email Body */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Generated Message Body
                </span>
                {email.body && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    {wordCount} words
                  </span>
                )}
              </div>

              {email.body && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-500/15"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy body</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {email.body ? (
              <div className="bg-slate-50/90 dark:bg-slate-950/70 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed shadow-inner">
                {email.body}
              </div>
            ) : (
              <div className="bg-slate-50/60 dark:bg-slate-950/40 p-7 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
                This email is waiting in the queue. Gemini AI will write and validate the message automatically when the worker picks it up.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400 dark:text-slate-500">Press ESC to close</span>
          <button type="button" onClick={onClose} className="btn-secondary px-4 py-2 text-xs sm:text-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
