import type { Fighter, PredictionEvent, ModelPrediction, MemoryEntry, BatchLog } from "@/types";

export const MOCK_FIGHTERS: Fighter[] = [
  {
    id: "f1",
    name: "Alex Volkanovski",
    division: "Featherweight",
    record: "26-4-0",
    stats: { sigStrikesPerMin: 7.07, takedownAvg: 1.85, strikingDefense: 58, takedownDefense: 70 },
    summary: "Elite volume striker with wrestling pedigree. Exceptional cardio and fight IQ.",
    lastImport: "2025-06-10T08:00:00Z",
  },
  {
    id: "f2",
    name: "Islam Makhachev",
    division: "Lightweight",
    record: "27-1-0",
    stats: { sigStrikesPerMin: 3.53, takedownAvg: 3.45, strikingDefense: 62, takedownDefense: 88 },
    summary: "Dominant grappler with improving striking. Relentless pressure and chain wrestling.",
    lastImport: "2025-06-10T08:00:00Z",
  },
  {
    id: "f3",
    name: "Sean O'Malley",
    division: "Bantamweight",
    record: "18-2-0",
    stats: { sigStrikesPerMin: 6.23, takedownAvg: 0.12, strikingDefense: 55, takedownDefense: 43 },
    summary: "Flashy striker with knockout power. Vulnerable to wrestling-heavy opponents.",
    lastImport: "2025-06-10T08:00:00Z",
  },
  {
    id: "f4",
    name: "Merab Dvalishvili",
    division: "Bantamweight",
    record: "18-4-0",
    stats: { sigStrikesPerMin: 4.81, takedownAvg: 5.02, strikingDefense: 60, takedownDefense: 85 },
    summary: "Relentless pace fighter. Insane cardio and non-stop takedown attempts.",
    lastImport: "2025-06-10T08:00:00Z",
  },
  {
    id: "f5",
    name: "Dricus Du Plessis",
    division: "Middleweight",
    record: "22-2-0",
    stats: { sigStrikesPerMin: 6.87, takedownAvg: 1.53, strikingDefense: 50, takedownDefense: 62 },
    summary: "Aggressive finisher with relentless forward pressure. Wild but effective.",
    lastImport: "2025-06-10T08:00:00Z",
  },
  {
    id: "f6",
    name: "Sean Strickland",
    division: "Middleweight",
    record: "29-6-0",
    stats: { sigStrikesPerMin: 6.14, takedownAvg: 0.78, strikingDefense: 62, takedownDefense: 72 },
    summary: "Volume jab-heavy striker with solid cardio. Frustrates opponents with pace.",
    lastImport: "2025-06-10T08:00:00Z",
  },
  {
    id: "f7",
    name: "Jon Jones",
    division: "Heavyweight",
    record: "27-1-0",
    stats: { sigStrikesPerMin: 4.29, takedownAvg: 1.82, strikingDefense: 64, takedownDefense: 94 },
    summary: "GOAT-tier fight IQ, creative striking, elite wrestling and ground control.",
    lastImport: "2025-06-10T08:00:00Z",
  },
  {
    id: "f8",
    name: "Tom Aspinall",
    division: "Heavyweight",
    record: "15-3-0",
    stats: { sigStrikesPerMin: 5.94, takedownAvg: 1.62, strikingDefense: 52, takedownDefense: 60 },
    summary: "Athletic HW with fast hands and solid BJJ. Susceptible to early pressure.",
    lastImport: "2025-06-10T08:00:00Z",
  },
];

const makePrediction = (
  modelId: string,
  modelName: string,
  fights: { a: string; b: string }[]
): ModelPrediction => ({
  modelId,
  modelName,
  batchId: `batch-${modelId}-${Date.now()}`,
  timestamp: new Date().toISOString(),
  fights: fights.map((f, i) => ({
    fightId: `fight-${i}`,
    fighterA: f.a,
    fighterB: f.b,
    predictedWinner: Math.random() > 0.5 ? f.a : f.b,
    method: ["KO/TKO", "Decision", "Submission", "Decision"][Math.floor(Math.random() * 4)],
    confidence: Math.floor(55 + Math.random() * 40),
    strongestPlay: i === 0,
    fade: i === fights.length - 1,
    reasoning: `Based on stylistic matchup analysis and historical performance metrics in similar fight contexts.`,
  })),
  eventSummary: {
    highestConfidencePick: fights[0].a,
    bestUnderdog: fights[fights.length - 1].b,
    avoidSpots: [fights[1]?.b || fights[0].b],
    overallCardConfidence: Math.floor(60 + Math.random() * 30),
  },
});

export const MOCK_HISTORY: PredictionEvent[] = [
  {
    id: "evt-001",
    name: "UFC 310 — Pantoja vs. Asakura",
    date: "2025-01-18",
    runId: "run-abc123",
    models: ["GPT-4.1", "Claude Sonnet 4"],
    predictions: [
      makePrediction("gpt4", "GPT-4.1", [
        { a: "Alex Volkanovski", b: "Sean O'Malley" },
        { a: "Islam Makhachev", b: "Merab Dvalishvili" },
      ]),
      makePrediction("claude", "Claude Sonnet 4", [
        { a: "Alex Volkanovski", b: "Sean O'Malley" },
        { a: "Islam Makhachev", b: "Merab Dvalishvili" },
      ]),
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
      makePrediction("gpt4", "GPT-4.1", [
        { a: "Jon Jones", b: "Tom Aspinall" },
        { a: "Dricus Du Plessis", b: "Sean Strickland" },
      ]),
    ],
    status: "complete",
  },
];

export const MOCK_MEMORY: MemoryEntry[] = [
  { id: "m1", modelId: "gpt4", content: "Volkanovski tends to fade in championship rounds against larger opponents.", timestamp: "2025-01-20T10:00:00Z", decayed: false },
  { id: "m2", modelId: "gpt4", content: "Makhachev's chain wrestling is historically undervalued by confidence models.", timestamp: "2025-01-20T10:05:00Z", decayed: false },
  { id: "m3", modelId: "claude", content: "Bantamweight fights increasingly decided by wrestling volume, not striking.", timestamp: "2025-01-22T14:00:00Z", decayed: true },
];

export const MOCK_LOGS: BatchLog[] = [
  { batchId: "batch-001", event: "UFC 310", timestamp: "2025-01-18T12:00:00Z", modelsRun: ["GPT-4.1", "Claude Sonnet 4"], status: "success" },
  { batchId: "batch-002", event: "UFC 311", timestamp: "2025-02-01T14:30:00Z", modelsRun: ["GPT-4.1", "Persona Alpha"], status: "success" },
  { batchId: "batch-003", event: "UFC FN 245", timestamp: "2025-02-15T09:00:00Z", modelsRun: ["Claude Sonnet 4"], status: "failed" },
];
