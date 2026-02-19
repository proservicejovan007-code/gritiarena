/** Structured stats for a fighter — matches Excel import schema */
export interface FighterStats {
  strikesLandedPerMin: number;
  strikingAccuracy: number;
  strikesAbsorbedPerMin?: number;
  strikingDefense?: number;
  takedownAvg: number;
  takedownDefense: number;
  submissionAvg: number;
  reach: number;
  stance: "Orthodox" | "Southpaw" | "Switch";
  age: number;
}

/** Betting / market data — populated when available */
export interface BettingData {
  moneyline?: number;
  impliedProbability?: number;
  openingLine?: number;
  lineMovement?: number;
}

export interface Fighter {
  id: string;
  name: string;
  division: string;
  record: string;
  stats: FighterStats;
  betting?: BettingData;
  summary: string;
  lastImport: string;
}

export interface Fight {
  id: string;
  fighterA: string;
  fighterB: string;
}

export interface AIModel {
  id: string;
  name: string;
  active: boolean;
  memoryLimit: number;
  version: string;
  lastRunAt?: string | null;
  totalRuns?: number;
  avgExecutionMs?: number;
  status?: "idle" | "running" | "error";
}

export interface FightPrediction {
  fightId: string;
  fighterA: string;
  fighterB: string;
  predictedWinner: string;
  method: string;
  confidence: number;
  strongestPlay: boolean;
  fade: boolean;
  reasoning: string;
}

export interface EventSummary {
  highestConfidencePick: string;
  bestUnderdog: string;
  avoidSpots: string[];
  overallCardConfidence: number;
}

export interface ModelPrediction {
  modelId: string;
  modelName: string;
  batchId: string;
  timestamp: string;
  fights: FightPrediction[];
  eventSummary: EventSummary;
}

export interface PredictionEvent {
  id: string;
  name: string;
  date: string;
  runId: string;
  models: string[];
  predictions: ModelPrediction[];
  status: "pending" | "running" | "complete";
}

export interface MemoryEntry {
  id: string;
  modelId: string;
  content: string;
  reflectionText: string;
  adjustmentNotes: string;
  timestamp: string;
  decayed: boolean;
}

export interface BatchLog {
  batchId: string;
  event: string;
  timestamp: string;
  modelsRun: string[];
  status: "success" | "failed" | "running";
}

export interface PredictionBatch {
  id: string;
  eventId: string;
  modelId: string;
  promptId: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: string;
  updatedAt: string;
}
