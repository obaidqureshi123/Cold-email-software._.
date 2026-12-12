"use client";

import { useState, useMemo, ChangeEvent, DragEvent } from "react";
import { useRouter } from "next/navigation";
import { createCampaign } from "@/lib/api";
import {
  Send,
  Upload,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Utensils,
  Building2,
  Stethoscope,
  ShoppingBag,
  GraduationCap,
  Briefcase,
  LayoutTemplate,
  TrendingUp,
  RefreshCw,
  Mail,
  ShieldCheck,
  Cpu,
  Trash2,
  ArrowRight,
  Check,
} from "lucide-react";

const BUSINESS_TYPES = [
  { value: "restaurant", label: "Restaurant", hint: "Menus, bookings & local diners", icon: Utensils },
  { value: "real estate", label: "Real estate", hint: "Listings, lead capture & tours", icon: Building2 },
  { value: "clinic or hospital", label: "Clinic or hospital", hint: "Patient trust & appointments", icon: Stethoscope },
  { value: "online store", label: "Online store", hint: "Checkout flow & product discovery", icon: ShoppingBag },
  { value: "school or academy", label: "School or academy", hint: "Admissions & parent info", icon: GraduationCap },
  { value: "other business", label: "Other business", hint: "Tailored B2B service pitch", icon: Briefcase },
];

const SERVICES = [
  {
    value: "web design",
    label: "Web design",
    description: "Modern, conversion-focused website build",
    icon: LayoutTemplate,
  },
  {
    value: "SEO",
    label: "SEO",
    description: "Higher local search & Google visibility",
    icon: TrendingUp,
  },
  {
    value: "website redesign",
    label: "Website redesign",
    description: "Refresh outdated UI, speed & mobile UX",
    icon: RefreshCw,
  },
];

const TYPE_LABELS: Record<string, string> = {
  restaurant: "restaurant website",
  "real estate": "property website",
  "clinic or hospital": "clinic website",
  "online store": "online store",
  "school or academy": "school website",
  "other business": "website",
};

const EMAIL_TOKEN_REGEX = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
const EMAIL_FIND_REGEX = /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g;

function getSubjectPreview(businessType: string, service: string): string {
  const label = TYPE_LABELS[businessType] || "website";
  if (service === "SEO") return `Quick question about your ${label} on Google`;
  if (service === "website redesign") return `Quick thought regarding your ${label}`;
  return `Quick question regarding your ${label}`;
}

export default function SendPage() {
  const router = useRouter();

  const [businessType, setBusinessType] = useState("restaurant");
  const [service, setService] = useState("web design");
  const [rawText, setRawText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ id: number; total: number; unsubscribed: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const emailStats = useMemo(() => {
    if (!rawText.trim()) {
      return { valid: [] as string[], duplicates: 0, invalid: 0 };
    }

    const seen = new Set<string>();
    const valid: string[] = [];
    let duplicates = 0;
    let invalid = 0;

    // Match backend behavior while gracefully handling messy CSV/text pastes
    const chunks = rawText.split(/[\s,;]+/).filter(Boolean);
    for (const chunk of chunks) {
      const cleaned = chunk.replace(/^["'<]+|[>"']+$/g, "").trim().toLowerCase();
      if (!cleaned) continue;
      if (EMAIL_TOKEN_REGEX.test(cleaned)) {
        if (seen.has(cleaned)) {
          duplicates += 1;
        } else {
          seen.add(cleaned);
          valid.push(cleaned);
        }
      } else if (cleaned.includes("@")) {
        const inlineMatches = cleaned.match(EMAIL_FIND_REGEX);
        if (inlineMatches && inlineMatches.length > 0) {
          for (const m of inlineMatches) {
            if (seen.has(m)) duplicates += 1;
            else {
              seen.add(m);
              valid.push(m);
            }
          }
        } else {
          invalid += 1;
        }
      }
    }

    return { valid, duplicates, invalid };
  }, [rawText]);

  const parsedEmails = emailStats.valid;
  const subjectPreview = getSubjectPreview(businessType, service);

  const readImportedFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setRawText((prev) => (prev ? `${prev}\n${content}` : content));
      }
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readImportedFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      readImportedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessInfo(null);

    if (parsedEmails.length === 0) {
      setErrorMessage("Please enter or upload at least one valid email address.");
      return;
    }

    try {
      setLoading(true);
      const result = await createCampaign({
        business_type: businessType,
        service,
        email_addresses: parsedEmails,
      });

      setSuccessInfo({
        id: result.id,
        total: result.total_emails,
        unsubscribed: result.unsubscribed_count,
      });
      setRawText("");
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to start sending campaign. Please check backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7 animate-fade-up">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gemini AI Copywriter + Python Guardrails</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Launch cold outreach campaign
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Pick an industry and service pitch, drop in your prospect list, and launch. Each message is personalized, quality-checked, and dispatched by the background worker.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/report")}
          className="btn-secondary px-4 py-2.5 text-xs sm:text-sm self-start md:self-auto"
        >
          <span>View live report</span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Success Notification */}
      {successInfo && (
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/90 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fade-up">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm">Batch #{successInfo.id} queued successfully</p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300/90 mt-0.5">
                {successInfo.total - successInfo.unsubscribed} email(s) queued.
                {successInfo.unsubscribed > 0 && ` ${successInfo.unsubscribed} unsubscribed address(es) skipped.`}
                {successInfo.total > successInfo.unsubscribed
                  ? " Background delivery has started automatically."
                  : " No emails were queued because all recipients have opted out."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push("/report")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm shrink-0"
          >
            <span>Open live monitor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50/90 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-200 text-sm flex items-start gap-3 animate-fade-up"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold">Unable to start campaign</p>
            <p className="text-rose-700 dark:text-rose-300 text-xs">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Main Split Bento Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Campaign Composer Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 glass-card p-6 sm:p-7 space-y-7">
          {/* Step 1: Target Business Type */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[11px] font-bold inline-flex items-center justify-center">
                  1
                </span>
                Target business type
              </label>
              <span className="text-xs text-slate-400 dark:text-slate-500">Tailors industry pain points</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {BUSINESS_TYPES.map((bt) => {
                const Icon = bt.icon;
                const active = businessType === bt.value;
                return (
                  <button
                    key={bt.value}
                    type="button"
                    onClick={() => setBusinessType(bt.value)}
                    className={`group relative text-left p-3 rounded-xl border transition-all ${
                      active
                        ? "bg-indigo-50/90 dark:bg-indigo-500/15 border-indigo-500 dark:border-indigo-400 ring-1 ring-indigo-500/30 shadow-sm"
                        : "bg-slate-50/60 dark:bg-slate-950/50 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <Icon
                        className={`w-4 h-4 ${
                          active
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                        }`}
                      />
                      {active && (
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs font-semibold ${
                        active ? "text-indigo-950 dark:text-indigo-100" : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {bt.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 line-clamp-1">
                      {bt.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Service Offer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[11px] font-bold inline-flex items-center justify-center">
                  2
                </span>
                Service to pitch
              </label>
              <span className="text-xs text-slate-400 dark:text-slate-500">Locks subject &amp; copy focus</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SERVICES.map((item) => {
                const Icon = item.icon;
                const active = service === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setService(item.value)}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      active
                        ? "bg-indigo-50/90 dark:bg-indigo-500/15 border-indigo-500 dark:border-indigo-400 ring-1 ring-indigo-500/30 shadow-sm"
                        : "bg-slate-50/60 dark:bg-slate-950/50 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                          active
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      {active && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                          Selected
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs font-semibold ${
                        active ? "text-indigo-950 dark:text-indigo-100" : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {item.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Recipient List & Drag-and-Drop */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="recipient-textarea"
                className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2"
              >
                <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[11px] font-bold inline-flex items-center justify-center">
                  3
                </span>
                Recipient email addresses
              </label>

              <div className="flex items-center gap-2">
                {rawText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRawText("")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}

                <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 border border-indigo-200/70 dark:border-indigo-500/25 px-3 py-1.5 rounded-lg transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import CSV / TXT</span>
                  <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`relative rounded-xl transition-all ${
                isDragging ? "ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900" : ""
              }`}
            >
              <textarea
                id="recipient-textarea"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={7}
                placeholder="Paste email addresses separated by commas, spaces, or new lines — or drag & drop a .csv / .txt file here..."
                className="w-full input-surface rounded-xl p-4 text-sm font-mono placeholder:font-sans resize-y"
              />
              {isDragging && (
                <div className="absolute inset-0 rounded-xl bg-indigo-500/10 backdrop-blur-[1px] border-2 border-dashed border-indigo-500 flex items-center justify-center pointer-events-none">
                  <div className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 shadow-lg text-xs font-semibold text-indigo-600 dark:text-indigo-300 flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Drop CSV or TXT file to import recipients
                  </div>
                </div>
              )}
            </div>

            {/* Live Extraction Metrics Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums border ${
                    parsedEmails.length > 0
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25"
                      : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  {parsedEmails.length} valid {parsedEmails.length === 1 ? "address" : "addresses"}
                </span>

                {emailStats.duplicates > 0 && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium tabular-nums bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25">
                    {emailStats.duplicates} duplicate{emailStats.duplicates > 1 ? "s" : ""} removed
                  </span>
                )}

                {emailStats.invalid > 0 && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium tabular-nums bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/25">
                    {emailStats.invalid} invalid ignored
                  </span>
                )}
              </div>

              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Unsubscribed contacts are auto-suppressed
              </span>
            </div>

            {/* Compact Parsed Pills Preview */}
            {parsedEmails.length > 0 && (
              <div className="glass-panel p-3 max-h-28 overflow-y-auto">
                <div className="flex flex-wrap gap-1.5">
                  {parsedEmails.slice(0, 18).map((addr) => (
                    <span
                      key={addr}
                      className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800"
                    >
                      {addr}
                    </span>
                  ))}
                  {parsedEmails.length > 18 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      +{parsedEmails.length - 18} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading || parsedEmails.length === 0}
            className="btn-primary w-full py-3.5 px-6 text-sm"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Creating &amp; queuing batch...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>
                  Start sending{parsedEmails.length > 0 ? ` (${parsedEmails.length} emails)` : ""}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Right: Live Campaign Blueprint & Guardrail Pipeline */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Live Subject & Blueprint Card */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Live Email Blueprint
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                Auto-configured
              </span>
            </div>

            <div className="glass-panel p-4 space-y-3">
              <div className="space-y-1">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500">
                  Fixed Subject Line
                </span>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{subjectPreview}</p>
              </div>

              <div className="border-t border-slate-200/70 dark:border-slate-800 pt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p className="font-medium text-slate-800 dark:text-slate-200">Hello,</p>
                <p className="italic text-slate-500 dark:text-slate-400">
                  [Gemini AI writes 50–80 crisp words addressing{" "}
                  <span className="not-italic font-semibold text-indigo-600 dark:text-indigo-300 capitalize">
                    {businessType}
                  </span>{" "}
                  pain points and pitching{" "}
                  <span className="not-italic font-semibold text-indigo-600 dark:text-indigo-300">
                    {service}
                  </span>{" "}
                  with a low-friction reply CTA — zero links, zero fluff.]
                </p>
                <div className="pt-2 border-t border-dashed border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500">
                  + Sender signature &amp; one-reply opt-out line appended automatically
                </div>
              </div>
            </div>
          </div>

          {/* 3-Stage Quality & Delivery Pipeline */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Automated Delivery Pipeline
            </h2>

            <div className="space-y-3.5">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    1. Gemini AI Copy Generation
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Generates tailored B2B copy per recipient industry without generic placeholders.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/70 dark:border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-300 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    2. Pure Python Quality Checks
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Enforces word count, blocks spam phrases &amp; links, and auto-retries up to 3 times if needed.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200/70 dark:border-violet-500/25 flex items-center justify-center text-violet-600 dark:text-violet-300 shrink-0">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    3. Resilient FIFO SMTP Worker
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Dispatches via Gmail SMTP while respecting the rolling 24-hour safety limit and IMAP opt-outs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
