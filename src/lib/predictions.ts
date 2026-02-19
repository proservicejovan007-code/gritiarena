import type { ModelPrediction } from "@/types";

export const makeMockPrediction = (
  modelId: string,
  modelName: string,
  fights: { a: string; b: string }[]
): ModelPrediction => ({
  modelId,
  modelName,
  batchId: `batch-${modelId}-${Date.now().toString(36)}`,
  timestamp: new Date().toISOString(),
  fights: fights.map((f, i) => ({
    fightId: `fight-${i}`,
    fighterA: f.a,
    fighterB: f.b,
    predictedWinner: Math.random() > 0.5 ? f.a : f.b,
    method: ["KO/TKO", "Unanimous Decision", "Submission", "Split Decision"][Math.floor(Math.random() * 4)],
    confidence: Math.floor(55 + Math.random() * 40),
    strongestPlay: i === 0,
    fade: i === fights.length - 1,
    reasoning: "Stylistic matchup analysis and historical performance data support this outcome given the fighter profiles and recent form.",
  })),
  eventSummary: {
    highestConfidencePick: fights[0]?.a || "N/A",
    bestUnderdog: fights[fights.length - 1]?.b || "N/A",
    avoidSpots: [fights[1]?.b || fights[0]?.b || "N/A"],
    overallCardConfidence: Math.floor(60 + Math.random() * 30),
  },
});
