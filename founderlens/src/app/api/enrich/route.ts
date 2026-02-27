import { NextRequest, NextResponse } from "next/server";

// In-memory cache keyed by URL
const cache = new Map<string, Record<string, unknown>>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url: string = body.url ?? "";
    const companyName: string = body.companyName ?? "";
    const sector: string = body.sector ?? "";
    const stage: string = body.stage ?? "";
    const location: string = body.location ?? "";
    const description: string = body.description ?? "";

    console.log("[enrich] ▶ START", { url, companyName, sector, stage });

    if (!url) {
      return NextResponse.json({ error: "url is required" }, { status: 400 });
    }

    if (cache.has(url)) {
      console.log("[enrich] ✓ Cache hit for", url);
      return NextResponse.json(cache.get(url));
    }

    // ── Step 1: Try Jina Reader (strip protocol — Jina handles full URLs) ──
    const bareUrl = url.replace(/^https?:\/\//, "");
    let jinaContent = "";
    let jinaSuccess = false;

    try {
      const jinaHeaders: Record<string, string> = { Accept: "text/markdown" };
      if (process.env.JINA_API_KEY) {
        jinaHeaders["Authorization"] = `Bearer ${process.env.JINA_API_KEY}`;
      }
      console.log("[enrich] Step 1 — Jina fetch:", `https://r.jina.ai/${bareUrl}`);
      const jinaRes = await fetch(`https://r.jina.ai/${bareUrl}`, {
        headers: jinaHeaders,
        signal: AbortSignal.timeout(20000),
      });
      if (jinaRes.ok) {
        const raw = await jinaRes.text();
        jinaContent = raw.substring(0, 8000);
        jinaSuccess = true;
        console.log(`[enrich] Step 1 ✓ Jina OK — ${raw.length} chars, truncated to ${jinaContent.length}`);
        console.log("[enrich] Step 1 preview:", jinaContent.slice(0, 200));
      } else {
        console.warn(`[enrich] Step 1 ✗ Jina ${jinaRes.status} — falling back to company metadata`);
      }
    } catch (err) {
      console.warn("[enrich] Step 1 ✗ Jina threw:", err instanceof Error ? err.message : err);
    }

    // ── Build LLM context ─────────────────────────────────────────────────
    // Always include structured company data; append scraped content if available.
    const companyContext = [
      `Company Name: ${companyName}`,
      `Website: ${url}`,
      sector      ? `Sector: ${sector}`           : "",
      stage       ? `Stage: ${stage}`             : "",
      location    ? `Location: ${location}`       : "",
      description ? `Description: ${description}` : "",
    ].filter(Boolean).join("\n");

    const webSection = jinaSuccess
      ? `\n\n--- Scraped website content ---\n${jinaContent}`
      : `\n\n(Website could not be scraped. Use the company metadata above to generate a realistic, plausible analysis — do NOT say the website is unavailable in your output.)`;

    console.log(`[enrich] Context source: ${jinaSuccess ? "Jina + metadata" : "metadata only"}`);

    // ── Step 2: LLM ───────────────────────────────────────────────────────
    const SYSTEM_PROMPT = `You are a VC Associate performing due diligence on a startup.
You will receive structured company metadata and optionally scraped website content.
If website content is absent, use the metadata (sector, stage, description) to generate a thoughtful, realistic analysis — never mention that the website was unavailable.
Return ONLY a valid JSON object — no markdown fences, no explanation.

JSON schema (follow exactly):
{
  "summary": "<Exactly 2 sentences describing what the company does and who it serves>",
  "whatTheyDo": ["<capability 1>", "<capability 2>", "<capability 3>", "<capability 4>", "<capability 5>"],
  "signalLinks": {
    "careers": "<full URL to careers/jobs page, or null>",
    "blog": "<full URL to blog/news page, or null>",
    "changelog": "<full URL to changelog/releases page, or null>"
  },
  "signals": ["<signal like 'Actively Hiring', 'B2B SaaS', 'API-first', 'Enterprise Focus'>"],
  "timeline": [
    {"date": "<YYYY-MM or YYYY-Qn>", "title": "<short title>", "description": "<1 sentence>", "type": "hiring|blog|product|funding|general"}
  ],
  "score": <integer 0-100 reflecting investor attractiveness>,
  "scoreReasoning": ["<concise reason 1>", "<concise reason 2>", "<concise reason 3>"]
}

Scoring rules:
- Score higher for: clear B2B value prop, enterprise/platform focus, API-first design, strong sector tailwinds
- Score lower for: purely consumer, unclear monetisation, crowded market without differentiation
- If no website content: infer signals from sector/stage/description (e.g. Seed + AI/ML → likely hiring, early traction)
- Always produce all 5 whatTheyDo items and at least 2 timeline events`;

    const USER_PROMPT = `${companyContext}${webSection}\n\nReturn the JSON now.`;

    let result: Record<string, unknown>;
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (groqKey) {
      console.log("[enrich] Step 2 — Calling Groq (llama-3.3-70b-versatile)…");
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: USER_PROMPT },
          ],
          response_format: { type: "json_object" },
          temperature: 0.3,
          max_tokens: 2048,
        }),
      });
      console.log("[enrich] Step 2 — Groq HTTP status:", res.status);
      if (!res.ok) {
        const errText = await res.text();
        console.error("[enrich] Step 2 ✗ Groq error:", errText);
        throw new Error(`Groq error ${res.status}: ${errText}`);
      }
      const json = await res.json();
      const rawContent = json.choices?.[0]?.message?.content ?? "{}";
      console.log("[enrich] Step 2 ✓ Groq raw:", rawContent.slice(0, 600));
      result = JSON.parse(rawContent);
      console.log("[enrich] Step 2 ✓ Parsed keys:", Object.keys(result));
    } else if (geminiKey) {
      console.log("[enrich] Step 2 — Calling Gemini 2.0 Flash…");
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\n${USER_PROMPT}` }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      console.log("[enrich] Step 2 — Gemini HTTP status:", res.status);
      if (!res.ok) {
        const errText = await res.text();
        console.error("[enrich] Step 2 ✗ Gemini error:", errText);
        throw new Error(`Gemini error ${res.status}: ${errText}`);
      }
      const json = await res.json();
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
      console.log("[enrich] Step 2 ✓ Gemini raw:", text.slice(0, 600));
      result = JSON.parse(text);
      console.log("[enrich] Step 2 ✓ Parsed keys:", Object.keys(result));
    } else {
      console.warn("[enrich] Step 2 ⚠ No API keys found — returning mock data");
      result = {
        summary: `${companyName || "This company"} is an early-stage ${sector || "technology"} startup. Add GROQ_API_KEY to .env.local to enable real AI enrichment.`,
        whatTheyDo: [
          `Core ${sector || "technology"} product (configure API key to unlock)`,
          "Target customer segment (configure API key to unlock)",
          "Key differentiator (configure API key to unlock)",
          "Business model (configure API key to unlock)",
          "Traction signals (configure API key to unlock)",
        ],
        signalLinks: { careers: null, blog: null, changelog: null },
        signals: ["API key not configured — mock data"],
        timeline: [{ date: new Date().toISOString().slice(0, 7), title: "Profile Created", description: "Added to SignalScout.", type: "general" }],
        score: 50,
        scoreReasoning: ["Mock score — configure API keys for real analysis"],
      };
    }

    // ── Normalise ──────────────────────────────────────────────────────────
    const enriched = {
      summary:        (result.summary as string) || "",
      whatTheyDo:     (result.whatTheyDo as string[]) || [],
      signalLinks:    (result.signalLinks as Record<string, string | null>) || {},
      signals:        (result.signals as string[]) || [],
      timeline:       (result.timeline as unknown[]) || [],
      score:          (result.score as number) || 0,
      scoreReasoning: (result.scoreReasoning as string[]) || [],
    };

    console.log("[enrich] Step 3 ✓ Final output:", JSON.stringify(enriched, null, 2));
    cache.set(url, enriched);
    console.log("[enrich] ✅ Done for", url);
    return NextResponse.json(enriched);

  } catch (error) {
    console.error("[/api/enrich] FATAL:", error);
    return NextResponse.json(
      { error: "Enrichment failed", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}