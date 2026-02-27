"use client";

import { use, useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Globe,
  MapPin,
  Calendar,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Briefcase,
  FileText,
  Package,
  DollarSign,
  Rocket,
  LayoutGrid,
  KeyRound,
  StickyNote,
  Clock,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompanies, useThesis } from "@/lib/context";
import { useLocalStorage } from "@/hooks/use-local-storage";
import mockCompanies from "@/data/mockCompanies.json";
import { Company, TimelineEvent } from "@/lib/types";
import {
  scoreCompanyAgainstThesis,
  getScoreColor,
  getScoreBgColor,
} from "@/lib/scoring";

// ─── Mock timeline events (shown when not yet enriched) ───────────────────────
const MOCK_TIMELINES: Record<string, TimelineEvent[]> = {
  default: [
    {
      date: "2025-Q4",
      title: "Seed Round Closed",
      description: "Raised initial funding to scale the product and team.",
      type: "funding",
    },
    {
      date: "2025-Q2",
      title: "Product Launch",
      description: "Publicly launched v1.0 with early design partners.",
      type: "product",
    },
    {
      date: "2024-Q4",
      title: "Company Founded",
      description: "Team assembled and began building initial prototype.",
      type: "general",
    },
  ],
};

// ─── Icon + color map for timeline event types ────────────────────────────────
const TIMELINE_ICONS: Record<
  TimelineEvent["type"],
  { icon: React.ElementType; color: string; bg: string }
> = {
  funding:  { icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" },
  product:  { icon: Package,    color: "text-blue-400",    bg: "bg-blue-500/10 border-blue-500/30" },
  hiring:   { icon: Briefcase,  color: "text-violet-400",  bg: "bg-violet-500/10 border-violet-500/30" },
  blog:     { icon: FileText,   color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/30" },
  general:  { icon: Rocket,     color: "text-zinc-400",    bg: "bg-zinc-800 border-zinc-700" },
};

// ─── Stage badge colour helper ────────────────────────────────────────────────
function getStageBadgeClass(stage: string) {
  const s = stage.toLowerCase();
  if (s.includes("pre"))      return "bg-purple-500/10 text-purple-400 border-purple-500/30";
  if (s.includes("seed"))     return "bg-blue-500/10 text-blue-400 border-blue-500/30";
  if (s.includes("series a")) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
  if (s.includes("series b")) return "bg-amber-500/10 text-amber-400 border-amber-500/30";
  return "bg-zinc-800 text-zinc-300 border-zinc-700";
}

// ─── Score ring component ─────────────────────────────────────────────────────
function ScoreRing({ percentage }: { percentage: number }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const color =
    percentage >= 75 ? "#34d399"
    : percentage >= 50 ? "#fbbf24"
    : percentage >= 25 ? "#fb923c"
    : "#f87171";
  return (
    <div className="relative flex items-center justify-center w-24 h-24">
      <svg className="-rotate-90" width="96" height="96">
        <circle cx="48" cy="48" r={radius} fill="none" stroke="#27272a" strokeWidth="8" />
        <circle
          cx="48" cy="48" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-2xl font-bold ${getScoreColor(percentage)}`}>{percentage}</span>
        <span className="text-[9px] text-muted-foreground uppercase tracking-wider">score</span>
      </div>
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────
export default function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { companies: savedCompanies, saveCompany, removeCompany, updateCompany } = useCompanies();
  const { thesis } = useThesis();

  // Per-company notes in localStorage (key: signalscout-notes-<id>)
  const [notes, setNotes] = useLocalStorage<string>(`signalscout-notes-${id}`, "");
  const [notesSaved, setNotesSaved] = useState(false);
  const notesTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [enriching, setEnriching] = useState(false);

  // ── Resolve company (saved first, then mock) ──────────────────────────────
  const company = useMemo(() => {
    const saved = savedCompanies.find((c) => c.id === id);
    if (saved) return saved;
    return (mockCompanies as Company[]).find((c) => c.id === id) ?? null;
  }, [id, savedCompanies]);

  const isSaved = useMemo(() => savedCompanies.some((c) => c.id === id), [savedCompanies, id]);

  // ── Scoring ───────────────────────────────────────────────────────────────
  const scoring = useMemo(
    () => (company ? scoreCompanyAgainstThesis(company, thesis) : null),
    [company, thesis]
  );

  // ── Timeline: enriched data first (+ signal link events injected at top), then mock ────
  const timeline: TimelineEvent[] = useMemo(() => {
    if (
      company?.enrichedData?.status === "complete" &&
      company.enrichedData.timeline &&
      company.enrichedData.timeline.length > 0
    ) {
      const signalEvents: TimelineEvent[] = [];
      const sl = company.enrichedData.signalLinks;
      const enrichedDate =
        company.enrichedData.lastEnrichedAt ?? company.enrichedData.enrichedAt;
      const dateStr = enrichedDate
        ? new Date(enrichedDate).toISOString().slice(0, 7)
        : new Date().toISOString().slice(0, 7);
      if (sl?.careers)
        signalEvents.push({
          date: dateStr,
          title: "Careers Page Detected",
          description: `Active hiring detected — ${sl.careers}`,
          type: "hiring",
        });
      if (sl?.blog)
        signalEvents.push({
          date: dateStr,
          title: "Blog / Content Hub Detected",
          description: `Active content marketing — ${sl.blog}`,
          type: "blog",
        });
      if (sl?.changelog)
        signalEvents.push({
          date: dateStr,
          title: "Changelog Detected",
          description: `Actively shipping — ${sl.changelog}`,
          type: "product",
        });
      return [...signalEvents, ...company.enrichedData.timeline];
    }
    return MOCK_TIMELINES[id] ?? MOCK_TIMELINES.default;
  }, [company, id]);

  // ── Auto-save notes (debounced 800ms) ─────────────────────────────────────
  const handleNotesChange = useCallback(
    (value: string) => {
      setNotes(value);
      setNotesSaved(false);
      if (notesTimer.current) clearTimeout(notesTimer.current);
      notesTimer.current = setTimeout(() => {
        if (isSaved && company) updateCompany(company.id, { notes: value });
        setNotesSaved(true);
        notesTimer.current = setTimeout(() => setNotesSaved(false), 2000);
      }, 800);
    },
    [setNotes, isSaved, company, updateCompany]
  );

  // ── Bookmark / save company ───────────────────────────────────────────────
  const handleSave = useCallback(() => {
    if (!company) return;
    if (isSaved) removeCompany(company.id);
    else saveCompany({ ...company, notes });
  }, [company, isSaved, notes, removeCompany, saveCompany]);

  // ── Enrich ────────────────────────────────────────────────────────────────
  const handleEnrich = useCallback(async () => {
    if (!company || enriching) return;
    setEnriching(true);
    if (!isSaved) saveCompany({ ...company, notes });
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: company.website,
          companyName: company.name,
          sector: company.sector,
          stage: company.stage,
          location: company.location,
          description: company.description ?? "",
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      updateCompany(company.id, {
        enrichedData: {
          status: "complete",
          summary: data.summary,
          whatTheyDo: data.whatTheyDo,
          signals: data.signals,
          signalLinks: data.signalLinks,
          score: data.score,
          scoreReasoning: data.scoreReasoning,
          timeline: data.timeline,
          lastEnrichedAt: new Date().toISOString(),
          enrichedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error("Enrichment error:", err);
      updateCompany(company.id, {
        enrichedData: {
          ...company.enrichedData,
          status: "error",
          error: err instanceof Error ? err.message : "Enrichment failed. Check API keys in .env.local.",
        },
      });
    } finally {
      setEnriching(false);
    }
  }, [company, enriching, isSaved, notes, saveCompany, updateCompany]);

  // ── Keyboard shortcuts (E = enrich, S = save/bookmark) ───────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.key === "e" || e.key === "E") && !e.metaKey && !e.ctrlKey) { e.preventDefault(); handleEnrich(); }
      if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey) { e.preventDefault(); handleSave(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleEnrich, handleSave]);

  // ── Not found ─────────────────────────────────────────────────────────────
  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800/80 mb-4">
          <Building2 className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold mb-1">Company not found</h2>
        <p className="text-sm text-muted-foreground mb-6">
          This company doesn&apos;t exist or hasn&apos;t been added yet.
        </p>
        <Link href="/companies">
          <Button variant="outline" className="border-zinc-800">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Companies
          </Button>
        </Link>
      </div>
    );
  }

  const enrichStatus = company.enrichedData?.status;
  const isEnriched = enrichStatus === "complete";
  const isError = enrichStatus === "error";

  return (
    <div className="space-y-6 max-w-7xl">

      {/* ══ HEADER ══════════════════════════════════════════════════════════ */}
      <div>
        <Link
          href="/companies"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Companies
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {/* Identity */}
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-800 border border-zinc-700">
              <Building2 className="h-7 w-7 text-muted-foreground" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h1 className="text-2xl font-bold tracking-tight">{company.name}</h1>
                <Badge className={`text-xs font-semibold ${getStageBadgeClass(company.stage)}`}>
                  {company.stage}
                </Badge>
                <Badge variant="secondary" className="text-xs bg-zinc-800/80">{company.sector}</Badge>
                {isEnriched && (
                  <Badge className="text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                    <Sparkles className="mr-1 h-3 w-3" />Enriched
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <a
                  href={company.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-primary transition-colors"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {company.website.replace(/^https?:\/\//, "")}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{company.location}</span>
                {company.founded && (
                  <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Founded {company.founded}</span>
                )}
                {isEnriched && (company.enrichedData?.lastEnrichedAt ?? company.enrichedData?.enrichedAt) && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Enriched {new Date((company.enrichedData?.lastEnrichedAt ?? company.enrichedData?.enrichedAt)!).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="outline" size="sm" className="border-zinc-800 hover:bg-zinc-800/60" onClick={handleSave}>
              {isSaved
                ? <BookmarkCheck className="mr-2 h-3.5 w-3.5 text-primary" />
                : <Bookmark className="mr-2 h-3.5 w-3.5" />
              }
              {isSaved ? "Saved" : "Save"}
              <kbd className="ml-2 hidden sm:inline-flex h-4 items-center rounded border border-zinc-700 bg-zinc-800 px-1 font-mono text-[10px]">S</kbd>
            </Button>
            <Button
              size="sm"
              className="relative bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
              onClick={handleEnrich}
              disabled={enriching}
            >
              {enriching
                ? <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                : <Sparkles className="mr-2 h-4 w-4" />
              }
              {enriching ? "Enriching…" : isEnriched ? "Re-Enrich" : "Enrich with AI"}
              <kbd className="ml-2 hidden sm:inline-flex h-4 items-center rounded border border-primary-foreground/30 bg-primary-foreground/10 px-1 font-mono text-[10px]">E</kbd>
            </Button>
          </div>
        </div>
      </div>

      <Separator className="bg-zinc-800" />

      {/* ══ ERROR BANNER ════════════════════════════════════════════════════ */}
      {isError && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3">
          <AlertCircle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-400">Enrichment failed</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {company.enrichedData?.error ?? "Check that GEMINI_API_KEY or GROQ_API_KEY is set in .env.local"}
            </p>
          </div>
          <Button size="sm" variant="ghost" className="ml-auto text-xs h-7" onClick={handleEnrich}>Retry</Button>
        </div>
      )}

      {/* ══ MAIN 2-COLUMN GRID ══════════════════════════════════════════════ */}
      <div className="grid gap-6 xl:grid-cols-3">

        {/* ─ LEFT (2 cols): Overview + Timeline + Notes ─ */}
        <div className="xl:col-span-2 space-y-6">

          {/* Company Overview */}
          <Card className="border-zinc-800 bg-zinc-900/50 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationFillMode: "both" }}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-base">Company Overview</CardTitle>
              </div>
              {!isEnriched && (
                <CardDescription className="text-xs">
                  Enrich this profile to generate an AI-powered summary and bullet breakdown.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {enriching ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full bg-zinc-800" />
                  <Skeleton className="h-4 w-5/6 bg-zinc-800" />
                  <Skeleton className="h-4 w-4/6 bg-zinc-800" />
                  <div className="pt-3 space-y-2">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-3.5 w-full bg-zinc-800" />
                    ))}
                  </div>
                </div>
              ) : isEnriched && company.enrichedData?.summary ? (
                <div className="space-y-5">
                  <p className="text-sm leading-relaxed">{company.enrichedData.summary}</p>
                  {company.enrichedData.whatTheyDo && company.enrichedData.whatTheyDo.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                        What they do
                      </h4>
                      <ul className="space-y-2">
                        {company.enrichedData.whatTheyDo.map((item, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                            <span className="text-sm text-muted-foreground leading-snug">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {company.enrichedData.signals && company.enrichedData.signals.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                        Detected signals
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {company.enrichedData.signals.map((signal, i) => (
                          <Badge key={i} variant="secondary" className="text-xs bg-zinc-800/80">{signal}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Signal Links — careers / blog / changelog */}
                  {company.enrichedData.signalLinks &&
                    Object.values(company.enrichedData.signalLinks).some(Boolean) && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                        Signal Links
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {company.enrichedData.signalLinks.careers && (
                          <a
                            href={company.enrichedData.signalLinks.careers}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-md border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs text-violet-400 hover:bg-violet-500/20 transition-colors"
                          >
                            <Briefcase className="h-3 w-3" />
                            Careers
                            <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                          </a>
                        )}
                        {company.enrichedData.signalLinks.blog && (
                          <a
                            href={company.enrichedData.signalLinks.blog}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-400 hover:bg-amber-500/20 transition-colors"
                          >
                            <FileText className="h-3 w-3" />
                            Blog
                            <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                          </a>
                        )}
                        {company.enrichedData.signalLinks.changelog && (
                          <a
                            href={company.enrichedData.signalLinks.changelog}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 rounded-md border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-xs text-blue-400 hover:bg-blue-500/20 transition-colors"
                          >
                            <Package className="h-3 w-3" />
                            Changelog
                            <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {company.description ?? "No description available. Click \u201cEnrich with AI\u201d to generate a detailed company summary."}
                  </p>
                  <Button
                    size="sm" variant="outline"
                    className="gap-2 bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                    onClick={handleEnrich}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Enrich to generate summary
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Signal Timeline — ALWAYS VISIBLE */}
          <Card className="border-zinc-800 bg-zinc-900/50 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "100ms", animationFillMode: "both" }}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base">Signal Timeline</CardTitle>
                </div>
                {!isEnriched && (
                  <Badge variant="secondary" className="text-[10px] bg-zinc-800/80">Mock data</Badge>
                )}
              </div>
              <CardDescription className="text-xs">
                {isEnriched
                  ? "Events detected from public sources during enrichment."
                  : "Placeholder events — enrich to surface real signals from the web."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative pl-7">
                <div className="absolute left-3 top-2 bottom-2 w-px bg-zinc-800" />
                <div className="space-y-6">
                  {timeline.map((event, i) => {
                    const cfg = TIMELINE_ICONS[event.type] ?? TIMELINE_ICONS.general;
                    const Icon = cfg.icon;
                    return (
                      <div key={i} className="relative">
                        <div className={`absolute -left-7 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border ${cfg.bg}`}>
                          <Icon className={`h-3 w-3 ${cfg.color}`} />
                        </div>
                        <div className="rounded-lg border border-zinc-800/60 bg-zinc-900/40 px-4 py-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium leading-tight">{event.title}</p>
                              <p className="text-xs text-muted-foreground mt-1 leading-snug">{event.description}</p>
                            </div>
                            <span className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-mono tabular-nums ${cfg.bg} ${cfg.color}`}>
                              {event.date}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Private Notes — auto-saves */}
          <Card className="border-zinc-800 bg-zinc-900/50 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StickyNote className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base">Private Notes</CardTitle>
                </div>
                <span className={`text-[10px] transition-opacity duration-300 ${notesSaved ? "text-emerald-400 opacity-100" : "opacity-0"}`}>
                  ✓ Saved
                </span>
              </div>
              <CardDescription className="text-xs">Auto-saved to your browser. Never shared.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Add your investment notes, due diligence items, or questions here…"
                className="min-h-[120px] bg-zinc-950 border-zinc-800 resize-none text-sm placeholder:text-muted-foreground/50 focus-visible:ring-primary/40"
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
              />
              <div className="flex items-center gap-2 mt-2.5">
                <KeyRound className="h-3 w-3 text-muted-foreground" />
                <p className="text-[10px] text-muted-foreground">
                  Stored in localStorage &mdash; key:{" "}
                  <code className="rounded bg-zinc-800 px-1 font-mono">signalscout-notes-{id}</code>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ─ RIGHT (1 col): Thesis Match + Quick Info ─ */}
        <div className="space-y-6">

          {/* Thesis Match */}
          {scoring && (
            <Card className={`border ${getScoreBgColor(scoring.percentage)} animate-in fade-in slide-in-from-right-4 duration-500`} style={{ animationFillMode: "both" }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Thesis Match</CardTitle>
                <CardDescription className="text-xs">
                  How well {company.name} fits your investment thesis.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between">
                  <ScoreRing percentage={scoring.percentage} />
                  <div className="text-right">
                    <p className={`text-4xl font-bold ${getScoreColor(scoring.percentage)}`}>{scoring.percentage}</p>
                    <p className="text-xs text-muted-foreground">/ 100</p>
                    <p className={`text-xs font-semibold mt-1 ${getScoreColor(scoring.percentage)}`}>
                      {scoring.percentage >= 75 ? "Strong Match"
                        : scoring.percentage >= 50 ? "Good Fit"
                        : scoring.percentage >= 25 ? "Weak Fit"
                        : "Poor Match"}
                    </p>
                  </div>
                </div>

                <Separator className="bg-zinc-800" />

                {/* Breakdown */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Score Breakdown</p>
                  {scoring.breakdown.map((item, i) => {
                    const pct = item.maxPoints > 0 ? (item.points / item.maxPoints) * 100 : 0;
                    return (
                      <div key={i} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{item.label}</span>
                          <span className={item.points < 0 ? "text-red-400 font-mono" : item.matched ? "text-emerald-400 font-mono" : "text-zinc-500 font-mono"}>
                            {item.points > 0 ? "+" : ""}{item.points}
                            <span className="text-zinc-600">/{item.maxPoints}</span>
                          </span>
                        </div>
                        {item.maxPoints > 0 && (
                          <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.max(0, pct)}%`,
                                backgroundColor: item.points < 0 ? "#f87171" : item.matched ? "#34d399" : "#52525b",
                              }}
                            />
                          </div>
                        )}
                        <p className="text-[10px] text-muted-foreground">{item.detail}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Reasons */}
                {scoring.reasons.length > 0 && (
                  <>
                    <Separator className="bg-zinc-800" />
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        Reasons
                      </p>
                      {scoring.reasons.map((reason, i) => (
                        <div key={i} className="flex items-start gap-2">
                          {reason.type === "match" ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 mt-0.5 shrink-0" />
                          ) : reason.type === "caution" ? (
                            <AlertCircle className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-red-400 mt-0.5 shrink-0" />
                          )}
                          <span className={`text-[11px] leading-snug ${
                            reason.type === "match" ? "text-emerald-300/80"
                            : reason.type === "caution" ? "text-amber-300/80"
                            : "text-red-300/80"
                          }`}>{reason.text}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Quick Info */}
          <Card className="border-zinc-800 bg-zinc-900/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Company Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {([
                { label: "Stage", value: company.stage },
                { label: "Sector", value: company.sector },
                { label: "Location", value: company.location },
                ...(company.founded ? [{ label: "Founded", value: company.founded }] : []),
                { label: "Website", value: company.website.replace(/^https?:\/\//, ""), href: company.website },
              ] as { label: string; value: string; href?: string }[]).map(({ label, value, href }) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-primary truncate max-w-[140px] hover:underline underline-offset-4">
                      {value}
                    </a>
                  ) : (
                    <span className="text-xs font-medium truncate max-w-[140px]">{value}</span>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Enrich hint (when pending/not enriched) */}
          {!isEnriched && !isError && (
            <Card className="border-zinc-800 bg-zinc-900/30 border-dashed">
              <CardContent className="pt-5 pb-5 text-center space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 mx-auto">
                  <Sparkles className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">Run AI Enrichment</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Score reasoning, signals, and real timeline populate after enrichment.
                  </p>
                </div>
                <Button size="sm" className="w-full" onClick={handleEnrich} disabled={enriching}>
                  <Sparkles className="mr-2 h-3.5 w-3.5" />
                  Enrich with AI
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
