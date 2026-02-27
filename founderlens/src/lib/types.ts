// ── Core Data Types ──

export interface EnrichedData {
  status: "pending" | "enriching" | "complete" | "error";
  summary?: string;
  whatTheyDo?: string[];
  signals?: string[];
  signalLinks?: { careers?: string | null; blog?: string | null; changelog?: string | null };
  score?: number;
  scoreReasoning?: string[];
  timeline?: TimelineEvent[];
  lastEnrichedAt?: string;
  enrichedAt?: string;
  error?: string;
}

export interface TimelineEvent {
  date: string;
  title: string;
  description: string;
  type: "hiring" | "blog" | "product" | "funding" | "general";
}

export interface Company {
  id: string;
  name: string;
  website: string;
  location: string;
  sector: string;
  stage: string;
  founded?: string;
  description?: string;
  enrichedData: EnrichedData;
  notes?: string;
  savedAt?: string;
  listIds?: string[];
}

export interface WatchList {
  id: string;
  name: string;
  description?: string;
  companyIds: string[];
  createdAt: string;
  updatedAt: string;
}

// ── Thesis Types ──

export interface ThesisConfig {
  name: string;
  industries: string[];
  stages: string[];
  geographies: string[];
  greenFlags: string[];
  redFlags: string[];
  keywords: string[];
  minScore: number;
}

export const DEFAULT_THESIS: ThesisConfig = {
  name: "My Investment Thesis",
  industries: ["SaaS", "AI/ML", "Developer Tools", "FinTech", "HealthTech"],
  stages: ["Pre-Seed", "Seed", "Series A"],
  geographies: ["India", "USA", "Europe"],
  greenFlags: [
    "hiring",
    "open source",
    "B2B",
    "recurring revenue",
    "product-led growth",
  ],
  redFlags: ["no website", "no team info", "consumer only"],
  keywords: [
    "API",
    "platform",
    "enterprise",
    "automation",
    "infrastructure",
  ],
  minScore: 50,
};

// ── API Types ──

export interface EnrichRequest {
  url: string;
  companyName: string;
}

export interface EnrichResponse {
  summary: string;
  whatTheyDo: string[];
  signals: string[];
  score: number;
  scoreReasoning: string[];
  timeline: TimelineEvent[];
}
