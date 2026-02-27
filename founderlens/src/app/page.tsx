"use client";

import Link from "next/link";
import {
  Building2,
  Brain,
  List,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Target,
  Radar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCompanies, useLists, useThesis } from "@/lib/context";
import { DEFAULT_THESIS } from "@/lib/types";
import mockCompanies from "@/data/mockCompanies.json";
import { Company } from "@/lib/types";

export default function DashboardPage() {
  const { companies } = useCompanies();
  const { lists } = useLists();
  const { thesis } = useThesis();

  const savedCount = companies.length;
  const enrichedCount = companies.filter(
    (c) => c.enrichedData?.status === "complete"
  ).length;
  const listsCount = lists.length;
  const allCompanies = [
    ...companies,
    ...(mockCompanies as Company[]).filter(
      (m) => !companies.some((s) => s.id === m.id)
    ),
  ];

  // Detect if user hasn't personalised their thesis yet
  const isDefaultThesis =
    thesis.name === DEFAULT_THESIS.name &&
    JSON.stringify([...thesis.industries].sort()) ===
      JSON.stringify([...DEFAULT_THESIS.industries].sort());

  const stats = [
    {
      title: "Tracked Companies",
      value: allCompanies.length,
      icon: Building2,
      description: `${savedCount} saved`,
      href: "/companies",
    },
    {
      title: "Enriched Profiles",
      value: enrichedCount,
      icon: Sparkles,
      description: "AI-analyzed",
      href: "/companies",
    },
    {
      title: "Watchlists",
      value: listsCount,
      icon: List,
      description: "Active lists",
      href: "/lists",
    },
    {
      title: "Thesis Criteria",
      value: thesis.industries.length + thesis.greenFlags.length,
      icon: Target,
      description: "Active filters",
      href: "/thesis",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <Radar className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Your thesis-driven intelligence overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Link key={stat.title} href={stat.href}>
            <Card
              className="border-zinc-800 bg-zinc-900/50 transition-all duration-200 hover:bg-zinc-800/50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 cursor-pointer animate-in fade-in slide-in-from-bottom-3"
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: "both" }}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Set Thesis CTA — shown when user hasn't personalised thesis */}
      {isDefaultThesis && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 animate-in fade-in slide-in-from-bottom-3 duration-500">
          <div className="flex items-center gap-3 flex-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15">
              <Target className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">Set up your Investment Thesis</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                You&apos;re using the default thesis. Personalise your sectors, stages, and signals for accurate scoring.
              </p>
            </div>
          </div>
          <Link href="/thesis" className="shrink-0">
            <Button size="sm" className="gap-2 w-full sm:w-auto">
              <Brain className="h-3.5 w-3.5" />
              Personalise Thesis
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              Recent Companies
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {allCompanies.slice(0, 4).map((company) => (
              <Link
                key={company.id}
                href={`/companies/${company.id}`}
                className="flex items-center justify-between rounded-md p-2 transition-colors hover:bg-zinc-800/60"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-800">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{company.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {company.sector} · {company.stage}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    company.enrichedData?.status === "complete"
                      ? "default"
                      : "secondary"
                  }
                  className="text-xs"
                >
                  {company.enrichedData?.status === "complete"
                    ? "Enriched"
                    : "Pending"}
                </Badge>
              </Link>
            ))}
            <Link href="/companies">
              <Button variant="ghost" size="sm" className="w-full mt-2">
                View all companies
                <ArrowRight className="ml-2 h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 animate-in fade-in slide-in-from-bottom-3 duration-500" style={{ animationDelay: "120ms", animationFillMode: "both" }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Brain className="h-4 w-4" />
              Active Thesis
              {isDefaultThesis && (
                <span className="ml-auto text-[10px] font-normal rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 px-2 py-0.5">
                  Default
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">{thesis.name}</p>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Target Industries
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {thesis.industries.slice(0, 5).map((ind) => (
                      <Badge
                        key={ind}
                        variant="secondary"
                        className="text-xs bg-zinc-800/80"
                      >
                        {ind}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Target Stages
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {thesis.stages.map((s) => (
                      <Badge
                        key={s}
                        variant="secondary"
                        className="text-xs bg-zinc-800/80"
                      >
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Green Flags
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {thesis.greenFlags.slice(0, 4).map((flag) => (
                      <Badge
                        key={flag}
                        variant="secondary"
                        className="text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      >
                        {flag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <Link href="/thesis">
              <Button variant="ghost" size="sm" className="w-full">
                Edit thesis
                <ArrowRight className="ml-2 h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
