import type { Fighter, PredictionEvent, ModelPrediction, MemoryEntry, BatchLog, FighterStats } from "@/types";
import { PREDICTION_METHODS } from "@/config/constants";

// ─── FIGHTERS (25+) ──────────────────────────────────────────────

const fs = (
  slpm: number, acc: number, tdAvg: number, tdDef: number,
  subAvg: number, reach: number, stance: FighterStats["stance"], age: number
): FighterStats => ({
  strikesLandedPerMin: slpm, strikingAccuracy: acc, takedownAvg: tdAvg,
  takedownDefense: tdDef, submissionAvg: subAvg, reach, stance, age,
});

export const MOCK_FIGHTERS: Fighter[] = [
  { id: "f01", name: "Alex Volkanovski", division: "Featherweight", record: "26-4-0", stats: fs(7.07, 56, 1.85, 70, 0.4, 71.5, "Orthodox", 36), summary: "Elite volume striker with wrestling pedigree. Exceptional cardio and fight IQ.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f02", name: "Islam Makhachev", division: "Lightweight", record: "27-1-0", stats: fs(3.53, 59, 3.45, 88, 1.1, 70.5, "Orthodox", 33), summary: "Dominant grappler with improving striking. Relentless pressure and chain wrestling.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f03", name: "Sean O'Malley", division: "Bantamweight", record: "18-2-0", stats: fs(6.23, 55, 0.12, 43, 0.0, 72.0, "Switch", 30), summary: "Flashy striker with knockout power. Vulnerable to wrestling-heavy opponents.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f04", name: "Merab Dvalishvili", division: "Bantamweight", record: "18-4-0", stats: fs(4.81, 48, 5.02, 85, 0.3, 67.0, "Orthodox", 34), summary: "Relentless pace fighter. Insane cardio and non-stop takedown attempts.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f05", name: "Dricus Du Plessis", division: "Middleweight", record: "22-2-0", stats: fs(6.87, 52, 1.53, 62, 0.9, 74.0, "Orthodox", 30), summary: "Aggressive finisher with relentless forward pressure. Wild but effective.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f06", name: "Sean Strickland", division: "Middleweight", record: "29-6-0", stats: fs(6.14, 50, 0.78, 72, 0.1, 76.0, "Orthodox", 34), summary: "Volume jab-heavy striker with solid cardio. Frustrates opponents with pace.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f07", name: "Jon Jones", division: "Heavyweight", record: "27-1-0", stats: fs(4.29, 57, 1.82, 94, 0.5, 84.5, "Orthodox", 37), summary: "GOAT-tier fight IQ, creative striking, elite wrestling and ground control.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f08", name: "Tom Aspinall", division: "Heavyweight", record: "15-3-0", stats: fs(5.94, 60, 1.62, 60, 1.0, 78.0, "Orthodox", 31), summary: "Athletic HW with fast hands and solid BJJ. Susceptible to early pressure.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f09", name: "Ilia Topuria", division: "Featherweight", record: "16-0-0", stats: fs(5.42, 54, 2.31, 78, 0.8, 69.0, "Orthodox", 28), summary: "Undefeated knockout artist. Incredible power at featherweight. Solid wrestling base.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f10", name: "Max Holloway", division: "Featherweight", record: "25-7-0", stats: fs(6.38, 45, 0.53, 82, 0.2, 69.0, "Orthodox", 33), summary: "Volume striking legend. Extraordinary chin and late-round cardio surges.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f11", name: "Charles Oliveira", division: "Lightweight", record: "34-10-0", stats: fs(3.47, 53, 2.97, 55, 2.1, 74.0, "Orthodox", 35), summary: "Submission wizard with dangerous striking. Historically vulnerable to pressure but elite off his back.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f12", name: "Dustin Poirier", division: "Lightweight", record: "30-8-0", stats: fs(5.57, 52, 1.38, 68, 1.1, 72.0, "Southpaw", 36), summary: "Boxing-heavy finisher. Diamond-level toughness. Struggles against elite wrestlers.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f13", name: "Kamaru Usman", division: "Welterweight", record: "20-4-0", stats: fs(4.66, 53, 3.40, 97, 0.3, 76.0, "Orthodox", 38), summary: "Former dominant champion. Elite wrestling with improved striking power.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f14", name: "Leon Edwards", division: "Welterweight", record: "22-4-0", stats: fs(4.19, 48, 1.54, 82, 0.5, 74.0, "Orthodox", 33), summary: "Technical striker with range management. Head kick KO power. Solid takedown defense.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f15", name: "Belal Muhammad", division: "Welterweight", record: "24-3-0", stats: fs(3.69, 42, 4.48, 72, 0.2, 72.0, "Switch", 36), summary: "Pressure wrestler with relentless cardio. Decision machine with grinding style.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f16", name: "Shavkat Rakhmonov", division: "Welterweight", record: "18-0-0", stats: fs(4.51, 58, 2.80, 75, 2.0, 77.0, "Orthodox", 30), summary: "Undefeated finisher. 100% finish rate. Dangerous submissions and striking.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f17", name: "Alexander Pantoja", division: "Flyweight", record: "28-5-0", stats: fs(4.91, 47, 1.65, 68, 1.5, 65.5, "Orthodox", 34), summary: "Complete flyweight champion. Excellent grappling with serviceable striking.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f18", name: "Brandon Moreno", division: "Flyweight", record: "21-7-2", stats: fs(4.85, 46, 1.91, 62, 1.2, 68.0, "Orthodox", 30), summary: "Fan-favorite with slick boxing and solid submissions. Can be hittable at range.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f19", name: "Jamahal Hill", division: "Light Heavyweight", record: "12-2-0", stats: fs(5.76, 52, 0.41, 55, 0.0, 79.0, "Southpaw", 33), summary: "Long knockout artist. Heavy hands with speed. Questionable takedown defense.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f20", name: "Alex Pereira", division: "Light Heavyweight", record: "12-2-0", stats: fs(5.12, 56, 0.0, 50, 0.0, 79.0, "Orthodox", 37), summary: "Devastating left hook and kickboxing pedigree. Former two-division champion. Limited ground game.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f21", name: "Valentina Shevchenko", division: "Women's Flyweight", record: "23-4-1", stats: fs(4.18, 50, 2.26, 91, 1.1, 67.0, "Southpaw", 37), summary: "All-time great women's fighter. Complete skill set. Dominated division for years.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f22", name: "Zhang Weili", division: "Women's Strawweight", record: "25-3-0", stats: fs(6.01, 49, 1.84, 78, 0.3, 63.0, "Orthodox", 35), summary: "Power striking champion. Chinese MMA pioneer. Improved wrestling defense.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f23", name: "Khamzat Chimaev", division: "Middleweight", record: "13-0-0", stats: fs(4.73, 61, 4.67, 80, 0.8, 75.0, "Orthodox", 31), summary: "Undefeated wrestling machine with terrifying power. Can fight at multiple weights.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f24", name: "Robert Whittaker", division: "Middleweight", record: "25-7-0", stats: fs(4.65, 47, 1.25, 76, 0.3, 73.5, "Orthodox", 34), summary: "Former champion. Counter-striking specialist with solid takedown defense. Durable.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f25", name: "Petr Yan", division: "Bantamweight", record: "17-5-0", stats: fs(5.72, 51, 0.98, 71, 0.3, 67.0, "Orthodox", 32), summary: "Technical boxer with precise combinations. Strong body work. Cardio questions in 5-rounders.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f26", name: "Cory Sandhagen", division: "Bantamweight", record: "17-4-0", stats: fs(5.34, 49, 0.67, 79, 0.5, 70.0, "Orthodox", 33), summary: "Dynamic striker with unorthodox angles. Spinning attacks and high volume. Can be wrestled.", lastImport: "2025-06-10T08:00:00Z" },
  { id: "f27", name: "Ciryl Gane", division: "Heavyweight", record: "12-2-0", stats: fs(4.15, 55, 0.85, 73, 0.0, 81.0, "Orthodox", 35), summary: "Technical heavyweight with fluid movement. Muay Thai base. Questions about finishing power.", lastImport: "2025-06-10T08:00:00Z" },
];

// ─── HELPER: Build deterministic predictions ────────────────────

const METHODS = [...PREDICTION_METHODS];
const REASONING_POOL = [
  "Fighter A's volume striking and pressure pace should overwhelm Fighter B's defensive shell, especially in later rounds where cardio becomes a factor.",
  "The grappling differential is significant here. Superior chain wrestling and top control should neutralize the striking advantage on the feet.",
  "This is a classic striker vs. grappler matchup. The fighter with better takedown defense and distance management should dictate where the fight takes place.",
  "Historical data shows fighters with this striking accuracy delta tend to dominate at range. The reach advantage compounds this effect significantly.",
  "The submission threat forces a cautious approach from the opponent, opening up striking lanes. Expect a mixed approach with late finish potential.",
  "Counter-striking specialists historically perform well against pressure fighters in this division. Expect patient shot selection and defensive footwork.",
  "Both fighters have comparable skill sets but the younger fighter's speed and recovery advantage should be decisive in a competitive fight.",
  "This matchup heavily favors the wrestler based on takedown accuracy differentials. Without significant defensive adjustments, the ground game will be the deciding factor.",
];

function seededPrediction(
  modelId: string,
  modelName: string,
  fights: { a: string; b: string }[],
  seed: number
): ModelPrediction {
  const pick = (arr: readonly string[], i: number) => arr[i % arr.length];
  return {
    modelId,
    modelName,
    batchId: `batch-${modelId}-${seed.toString(36)}`,
    timestamp: new Date(1706000000000 + seed * 86400000).toISOString(),
    fights: fights.map((f, i) => {
      const conf = 55 + ((seed * (i + 1) * 17) % 40);
      const winnerIsA = ((seed + i) % 3) !== 0;
      return {
        fightId: `fight-${i}`,
        fighterA: f.a,
        fighterB: f.b,
        predictedWinner: winnerIsA ? f.a : f.b,
        method: pick(METHODS, (seed + i * 7) % METHODS.length),
        confidence: conf,
        strongestPlay: i === Math.floor(((seed * 3) % fights.length)),
        fade: i === Math.floor(((seed * 5 + 2) % fights.length)),
        reasoning: REASONING_POOL[(seed + i) % REASONING_POOL.length],
      };
    }),
    eventSummary: {
      highestConfidencePick: fights[0]?.a ?? "N/A",
      bestUnderdog: fights[fights.length - 1]?.b ?? "N/A",
      avoidSpots: [fights[Math.floor(fights.length / 2)]?.b ?? "N/A"],
      overallCardConfidence: 60 + ((seed * 13) % 30),
    },
  };
}

// ─── 12-FIGHT CARD ──────────────────────────────────────────────

const FULL_CARD_FIGHTS: { a: string; b: string }[] = [
  { a: "Alex Pereira", b: "Jamahal Hill" },
  { a: "Islam Makhachev", b: "Charles Oliveira" },
  { a: "Sean O'Malley", b: "Merab Dvalishvili" },
  { a: "Dricus Du Plessis", b: "Sean Strickland" },
  { a: "Shavkat Rakhmonov", b: "Belal Muhammad" },
  { a: "Ilia Topuria", b: "Max Holloway" },
  { a: "Jon Jones", b: "Tom Aspinall" },
  { a: "Kamaru Usman", b: "Leon Edwards" },
  { a: "Alexander Pantoja", b: "Brandon Moreno" },
  { a: "Khamzat Chimaev", b: "Robert Whittaker" },
  { a: "Petr Yan", b: "Cory Sandhagen" },
  { a: "Zhang Weili", b: "Valentina Shevchenko" },
];

// ─── HISTORY EVENTS ─────────────────────────────────────────────

export const MOCK_HISTORY: PredictionEvent[] = [
  {
    id: "evt-001",
    name: "UFC 310 — Pantoja vs. Asakura",
    date: "2025-01-18",
    runId: "run-abc123",
    models: ["GPT-4.1", "Claude Sonnet 4", "Gemini Ultra"],
    predictions: [
      seededPrediction("gpt4", "GPT-4.1", FULL_CARD_FIGHTS.slice(0, 6), 101),
      seededPrediction("claude", "Claude Sonnet 4", FULL_CARD_FIGHTS.slice(0, 6), 202),
      seededPrediction("gemini", "Gemini Ultra", FULL_CARD_FIGHTS.slice(0, 6), 303),
    ],
    status: "complete",
  },
  {
    id: "evt-002",
    name: "UFC 311 — Makhachev vs. Tsarukyan 2",
    date: "2025-02-01",
    runId: "run-def456",
    models: ["GPT-4.1", "Persona Alpha"],
    predictions: [
      seededPrediction("gpt4", "GPT-4.1", FULL_CARD_FIGHTS.slice(2, 10), 404),
      seededPrediction("alpha", "Persona Alpha", FULL_CARD_FIGHTS.slice(2, 10), 505),
    ],
    status: "complete",
  },
  {
    id: "evt-003",
    name: "UFC 312 — Du Plessis vs. Strickland 2",
    date: "2025-03-08",
    runId: "run-ghi789",
    models: ["GPT-4.1", "Claude Sonnet 4", "Persona Alpha"],
    predictions: [
      seededPrediction("gpt4", "GPT-4.1", FULL_CARD_FIGHTS, 606),
      seededPrediction("claude", "Claude Sonnet 4", FULL_CARD_FIGHTS, 707),
      seededPrediction("alpha", "Persona Alpha", FULL_CARD_FIGHTS, 808),
    ],
    status: "complete",
  },
  {
    id: "evt-004",
    name: "UFC Fight Night — Aspinall vs. Gane",
    date: "2025-04-12",
    runId: "run-jkl012",
    models: ["Claude Sonnet 4"],
    predictions: [
      seededPrediction("claude", "Claude Sonnet 4", FULL_CARD_FIGHTS.slice(4, 12), 909),
    ],
    status: "complete",
  },
];

// ─── MEMORY ENTRIES (3–5 per model, with reflection & adjustments) ──

export const MOCK_MEMORY: MemoryEntry[] = [
  { id: "m01", modelId: "gpt4", content: "Volkanovski tends to fade in championship rounds against larger opponents.", reflectionText: "Observed pattern across UFC 276, 284, 294 analysis cycles.", adjustmentNotes: "Reduce confidence +3% when Volkanovski faces opponents with >2 inch reach advantage in 5-round bouts.", timestamp: "2025-01-20T10:00:00Z", decayed: false },
  { id: "m02", modelId: "gpt4", content: "Makhachev's chain wrestling is historically undervalued by confidence models.", reflectionText: "Prediction accuracy for Makhachev fights was 12% below actual dominance metrics.", adjustmentNotes: "Increase wrestling-centric predictions by weighting takedown chain sequences more heavily.", timestamp: "2025-01-20T10:05:00Z", decayed: false },
  { id: "m03", modelId: "gpt4", content: "Southpaw vs Orthodox stance matchups show 8% higher KO rate historically.", reflectionText: "Cross-referenced 340 UFC bouts with mixed stance matchups.", adjustmentNotes: "Apply stance-based KO probability modifier in confidence calculations.", timestamp: "2025-02-15T09:00:00Z", decayed: false },
  { id: "m04", modelId: "gpt4", content: "Fighters returning from 12+ month layoffs show decreased performance in round 1 but normalize by round 3.", reflectionText: "Layoff data from 2020-2025 sample (n=89) shows consistent pattern.", adjustmentNotes: "Factor layoff duration into round-by-round confidence modeling.", timestamp: "2025-03-01T14:00:00Z", decayed: true },
  { id: "m05", modelId: "claude", content: "Bantamweight fights increasingly decided by wrestling volume, not striking.", reflectionText: "Division trend analysis shows takedown volume correlates 0.73 with W/L at 135.", adjustmentNotes: "Shift BW model weighting to 60% grappling metrics from previous 50%.", timestamp: "2025-01-22T14:00:00Z", decayed: false },
  { id: "m06", modelId: "claude", content: "Counter-strikers have 62% win rate against pressure fighters in title bouts.", reflectionText: "Title fight sample (n=47) shows counter-strikers outperform in championship rounds.", adjustmentNotes: "Boost counter-striker predictions in 5-round championship contexts.", timestamp: "2025-02-10T11:00:00Z", decayed: false },
  { id: "m07", modelId: "claude", content: "Heavyweight KO rate has decreased 15% since 2022 due to improved defensive wrestling.", reflectionText: "Modern HW game is shifting toward mixed approaches.", adjustmentNotes: "Reduce KO method probability for HW predictions by 12% baseline.", timestamp: "2025-03-15T09:30:00Z", decayed: true },
  { id: "m08", modelId: "alpha", content: "Submission attempts from bottom position succeed 23% more often at Lightweight.", reflectionText: "LW flexibility and scramble data supports this across 200+ bouts.", adjustmentNotes: "Increase submission pathway viability for LW fighters with guard-based games.", timestamp: "2025-01-25T16:00:00Z", decayed: false },
  { id: "m09", modelId: "alpha", content: "Fight-week weight cuts >10% body mass correlate with 18% higher finish rate against.", reflectionText: "Weight cut severity data from 2023-2025 (n=156 fights).", adjustmentNotes: "Monitor weigh-in data for significant cuts and adjust durability scoring.", timestamp: "2025-02-05T12:00:00Z", decayed: false },
  { id: "m10", modelId: "alpha", content: "Altitude-based events (Mexico City, Denver) show 22% higher late-round stoppage rate.", reflectionText: "Cardio degradation at altitude is underappreciated in standard models.", adjustmentNotes: "Apply altitude modifier for events above 5000ft elevation.", timestamp: "2025-03-10T08:00:00Z", decayed: false },
  { id: "m11", modelId: "gemini", content: "Cage-cutting ability is the strongest predictor of round control in striking matchups.", reflectionText: "Positional data from 500+ rounds shows cage-cutting as top-3 metric.", adjustmentNotes: "Integrate cage-cutting score as primary striking matchup feature.", timestamp: "2025-02-20T10:00:00Z", decayed: false },
  { id: "m12", modelId: "gemini", content: "Fighters switching camps within 12 months show a 30% variance increase in performance.", reflectionText: "Camp change analysis (n=34) shows inconsistent adaptation periods.", adjustmentNotes: "Flag recent camp changes as high-variance indicators in confidence scoring.", timestamp: "2025-03-05T15:00:00Z", decayed: false },
  { id: "m13", modelId: "gemini", content: "Female divisions show 40% higher decision rate than male counterparts.", reflectionText: "Gender-based finish rate analysis across all weight classes.", adjustmentNotes: "Adjust method probability distributions for women's divisions toward decision outcomes.", timestamp: "2025-03-20T11:30:00Z", decayed: true },
];

// ─── EXECUTION LOGS (15+ entries) ───────────────────────────────

export const MOCK_LOGS: BatchLog[] = [
  { batchId: "batch-001", event: "UFC 310", timestamp: "2025-01-18T12:00:00Z", modelsRun: ["GPT-4.1", "Claude Sonnet 4", "Gemini Ultra"], status: "success" },
  { batchId: "batch-002", event: "UFC 310 (re-run)", timestamp: "2025-01-18T14:30:00Z", modelsRun: ["GPT-4.1"], status: "success" },
  { batchId: "batch-003", event: "UFC 311", timestamp: "2025-02-01T10:00:00Z", modelsRun: ["GPT-4.1", "Persona Alpha"], status: "success" },
  { batchId: "batch-004", event: "UFC 311", timestamp: "2025-02-01T10:15:00Z", modelsRun: ["Claude Sonnet 4"], status: "failed" },
  { batchId: "batch-005", event: "UFC 311 (retry)", timestamp: "2025-02-01T11:00:00Z", modelsRun: ["Claude Sonnet 4"], status: "success" },
  { batchId: "batch-006", event: "UFC 312", timestamp: "2025-03-08T09:00:00Z", modelsRun: ["GPT-4.1", "Claude Sonnet 4", "Persona Alpha"], status: "success" },
  { batchId: "batch-007", event: "UFC FN — Aspinall vs. Gane", timestamp: "2025-04-12T08:00:00Z", modelsRun: ["Claude Sonnet 4"], status: "success" },
  { batchId: "batch-008", event: "UFC FN — Aspinall vs. Gane", timestamp: "2025-04-12T08:30:00Z", modelsRun: ["GPT-4.1", "Gemini Ultra"], status: "running" },
  { batchId: "batch-009", event: "UFC 313 (test)", timestamp: "2025-04-20T10:00:00Z", modelsRun: ["Persona Alpha", "Persona Beta"], status: "failed" },
  { batchId: "batch-010", event: "UFC 313", timestamp: "2025-04-26T09:00:00Z", modelsRun: ["GPT-4.1", "Claude Sonnet 4", "Persona Alpha", "Gemini Ultra"], status: "success" },
  { batchId: "batch-011", event: "UFC FN — Edwards vs. Muhammad", timestamp: "2025-05-10T07:00:00Z", modelsRun: ["GPT-4.1", "Claude Sonnet 4"], status: "success" },
  { batchId: "batch-012", event: "UFC 314", timestamp: "2025-05-24T09:30:00Z", modelsRun: ["GPT-4.1", "Claude Sonnet 4", "Gemini Ultra"], status: "success" },
  { batchId: "batch-013", event: "UFC 314 (memory test)", timestamp: "2025-05-24T12:00:00Z", modelsRun: ["Persona Alpha"], status: "success" },
  { batchId: "batch-014", event: "UFC FN — Yan vs. Sandhagen", timestamp: "2025-06-07T08:00:00Z", modelsRun: ["Claude Sonnet 4", "Gemini Ultra"], status: "failed" },
  { batchId: "batch-015", event: "UFC FN — Yan vs. Sandhagen (retry)", timestamp: "2025-06-07T10:00:00Z", modelsRun: ["Claude Sonnet 4", "Gemini Ultra"], status: "success" },
  { batchId: "batch-016", event: "UFC 315", timestamp: "2025-06-21T09:00:00Z", modelsRun: ["GPT-4.1", "Claude Sonnet 4", "Persona Alpha", "Gemini Ultra", "Persona Beta"], status: "success" },
];

// ─── FULL CARD EXPORT (for "Load Full Card" button) ─────────────

export const MOCK_FULL_CARD = FULL_CARD_FIGHTS;
