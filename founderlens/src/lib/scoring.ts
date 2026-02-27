import { ThesisConfig, Company } from "./types";

export interface ScoreBreakdown {
  label: string;
  points: number;
  maxPoints: number;
  matched: boolean;
  detail: string;
}

export type ReasonType = "match" | "caution" | "fail";

export interface ScoringReason {
  type: ReasonType;
  text: string;
}

export interface ScoringResult {
  totalScore: number;
  maxScore: number;
  percentage: number;
  breakdown: ScoreBreakdown[];
  /** @deprecated use reasons instead */
  reasoning: string[];
  reasons: ScoringReason[];
}

/**
 * Scores a company against the investment thesis.
 * Produces an explainable breakdown and a structured reasons list.
 */
export function scoreCompanyAgainstThesis(
  company: Company,
  thesis: ThesisConfig
): ScoringResult {
  const breakdown: ScoreBreakdown[] = [];
  const reasoning: string[] = [];
  const reasons: ScoringReason[] = [];

  const push = (type: ReasonType, text: string) => {
    reasons.push({ type, text });
    reasoning.push(text);
  };

  // 1. Industry Match (0-20 pts)
  const industryMatch = thesis.industries.some(
    (ind) =>
      company.sector.toLowerCase().includes(ind.toLowerCase()) ||
      ind.toLowerCase().includes(company.sector.toLowerCase())
  );
  const matchedIndustry = thesis.industries.find(
    (ind) =>
      company.sector.toLowerCase().includes(ind.toLowerCase()) ||
      ind.toLowerCase().includes(company.sector.toLowerCase())
  );
  breakdown.push({
    label: "Industry Match",
    points: industryMatch ? 20 : 0,
    maxPoints: 20,
    matched: industryMatch,
    detail: industryMatch
      ? `"${company.sector}" aligns with thesis industries`
      : `"${company.sector}" not in thesis industries`,
  });
  if (industryMatch) push("match", `Industry Match: ${matchedIndustry ?? company.sector}`);
  else push("caution", `Industry: "${company.sector}" outside thesis focus`);

  // 2. Stage Match (0-15 pts)
  const stageMatch = thesis.stages.some(
    (s) => s.toLowerCase() === company.stage.toLowerCase()
  );
  breakdown.push({
    label: "Stage Match",
    points: stageMatch ? 15 : 0,
    maxPoints: 15,
    matched: stageMatch,
    detail: stageMatch
      ? `"${company.stage}" is a target stage`
      : `"${company.stage}" not in target stages (${thesis.stages.join(", ")})`,
  });
  if (stageMatch) push("match", `Stage: ${company.stage} is a target stage`);
  else push("caution", `Caution: ${company.stage} not in target stages`);

  // 3. Geography Match (0-10 pts)
  const geoMatch = thesis.geographies.some((geo) =>
    company.location.toLowerCase().includes(geo.toLowerCase())
  );
  const matchedGeo = thesis.geographies.find((geo) =>
    company.location.toLowerCase().includes(geo.toLowerCase())
  );
  breakdown.push({
    label: "Geography Match",
    points: geoMatch ? 10 : 0,
    maxPoints: 10,
    matched: geoMatch,
    detail: geoMatch
      ? `"${company.location}" matches target geography`
      : `"${company.location}" not in target geographies`,
  });
  if (geoMatch) push("match", `Geography: ${matchedGeo ?? company.location}`);
  else push("caution", `Location: "${company.location}" outside target regions`);

  // 4. Green Flag Signals (0-25 pts)
  let greenFlagPoints = 0;
  const enriched = company.enrichedData;
  if (enriched.status === "complete" && enriched.signals) {
    const signalText = [
      ...(enriched.signals || []),
      enriched.summary || "",
      ...(enriched.whatTheyDo || []),
    ]
      .join(" ")
      .toLowerCase();

    const matchedFlags = thesis.greenFlags.filter((flag) =>
      signalText.includes(flag.toLowerCase())
    );
    greenFlagPoints = Math.min(
      25,
      matchedFlags.length * Math.floor(25 / Math.max(thesis.greenFlags.length, 1))
    );
    matchedFlags.forEach((f) => push("match", `Green flag: "${f}" detected`));
  }
  breakdown.push({
    label: "Green Flag Signals",
    points: greenFlagPoints,
    maxPoints: 25,
    matched: greenFlagPoints > 0,
    detail:
      greenFlagPoints > 0
        ? `${greenFlagPoints} pts from matching green flags`
        : enriched.status !== "complete"
        ? "Not yet enriched — enrich to unlock this score"
        : "No green flags detected",
  });
  if (enriched.status !== "complete")
    push("caution", "Not enriched yet — green flags, keywords & activity unscored");

  // 5. Keyword Matches (0-15 pts)
  let keywordPoints = 0;
  if (enriched.status === "complete") {
    const allText = [
      enriched.summary || "",
      ...(enriched.whatTheyDo || []),
      ...(enriched.signals || []),
      company.description || "",
    ]
      .join(" ")
      .toLowerCase();

    const matchedKeywords = thesis.keywords.filter((kw) =>
      allText.includes(kw.toLowerCase())
    );
    keywordPoints = Math.min(
      15,
      matchedKeywords.length * Math.floor(15 / Math.max(thesis.keywords.length, 1))
    );
    matchedKeywords.forEach((kw) => push("match", `Keyword match: "${kw}"`));
  }
  breakdown.push({
    label: "Keyword Relevance",
    points: keywordPoints,
    maxPoints: 15,
    matched: keywordPoints > 0,
    detail:
      keywordPoints > 0
        ? `${keywordPoints} pts from keyword matches`
        : enriched.status !== "complete"
        ? "Not yet enriched"
        : "No keyword matches",
  });

  // 6. Red Flag Penalty (0 to -15 pts)
  let redFlagPenalty = 0;
  if (enriched.status === "complete") {
    const allText = [
      enriched.summary || "",
      ...(enriched.whatTheyDo || []),
      ...(enriched.signals || []),
      company.description || "",
    ]
      .join(" ")
      .toLowerCase();

    const matchedRedFlags = thesis.redFlags.filter((flag) =>
      allText.includes(flag.toLowerCase())
    );
    redFlagPenalty = matchedRedFlags.length * -5;
    matchedRedFlags.forEach((f) => push("fail", `Red flag: "${f}" detected`));
  }
  breakdown.push({
    label: "Red Flags",
    points: redFlagPenalty,
    maxPoints: 0,
    matched: redFlagPenalty < 0,
    detail:
      redFlagPenalty < 0
        ? `${Math.abs(redFlagPenalty)} pts deducted for red flags`
        : "No red flags",
  });

  // 7. Activity Signal (0-15 pts)
  let activityPoints = 0;
  if (enriched.status === "complete" && enriched.signals) {
    const hasHiring = enriched.signals.some((s) =>
      s.toLowerCase().includes("hiring")
    );
    const hasBlog = enriched.signals.some((s) =>
      s.toLowerCase().includes("blog")
    );
    const hasCareers = enriched.signals.some((s) =>
      s.toLowerCase().includes("career")
    );

    if (hasHiring || hasCareers) {
      activityPoints += 10;
      push("match", "Actively hiring — strong growth signal");
    }
    if (hasBlog) {
      activityPoints += 5;
      push("match", "Active blog / content marketing");
    }
    activityPoints = Math.min(15, activityPoints);
  }
  breakdown.push({
    label: "Activity Signals",
    points: activityPoints,
    maxPoints: 15,
    matched: activityPoints > 0,
    detail:
      activityPoints > 0
        ? `${activityPoints} pts from detected activity`
        : enriched.status !== "complete"
        ? "Not yet enriched"
        : "No activity signals",
  });

  // Merge LLM's own scoreReasoning (if enriched) — deduplicate
  if (enriched.status === "complete" && enriched.scoreReasoning?.length) {
    const existing = new Set(reasons.map((r) => r.text.toLowerCase()));
    enriched.scoreReasoning.forEach((r) => {
      if (!existing.has(r.toLowerCase())) {
        const isNeg = /\b(risk|red flag|caution|warn|concern|weak|poor|early stage|no )\b/i.test(r);
        push(isNeg ? "caution" : "match", r);
      }
    });
  }

  // Compute total
  const totalScore = breakdown.reduce((sum, b) => sum + b.points, 0);
  const maxScore = breakdown
    .filter((b) => b.maxPoints > 0)
    .reduce((sum, b) => sum + b.maxPoints, 0);
  const percentage = Math.max(0, Math.min(100, Math.round((totalScore / maxScore) * 100)));

  return { totalScore, maxScore, percentage, breakdown, reasoning, reasons };
}

export function getScoreColor(score: number): string {
  if (score >= 75) return "text-emerald-400";
  if (score >= 50) return "text-amber-400";
  if (score >= 25) return "text-orange-400";
  return "text-red-400";
}

export function getScoreBgColor(score: number): string {
  if (score >= 75) return "bg-emerald-400/10 border-emerald-400/20";
  if (score >= 50) return "bg-amber-400/10 border-amber-400/20";
  if (score >= 25) return "bg-orange-400/10 border-orange-400/20";
  return "bg-red-400/10 border-red-400/20";
}
