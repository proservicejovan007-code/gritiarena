import type { ModelPrediction } from "@/types";
import { PREDICTION_METHODS } from "@/config/constants";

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

const METHODS = [...PREDICTION_METHODS];

export const makeMockPrediction = (
  modelId: string,
  modelName: string,
  fights: { a: string; b: string }[]
): ModelPrediction => {
  const seed = modelId.charCodeAt(0) + Date.now() % 1000;
  return {
    modelId,
    modelName,
    batchId: `batch-${modelId}-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    fights: fights.map((f, i) => {
      const conf = 55 + ((seed * (i + 1) * 17) % 40);
      const winnerIsA = ((seed + i) % 3) !== 0;
      return {
        fightId: `fight-${i}`,
        fighterA: f.a,
        fighterB: f.b,
        predictedWinner: winnerIsA ? f.a : f.b,
        method: METHODS[(seed + i * 7) % METHODS.length],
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
};
