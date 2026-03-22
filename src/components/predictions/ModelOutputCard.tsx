import { Zap, AlertTriangle, Target } from "lucide-react";
import type { ModelPrediction } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ModelOutputCardProps {
  prediction: ModelPrediction;
}

function confidenceColor(confidence: number): string {
  if (confidence >= 80) return "text-arena-success";
  if (confidence >= 65) return "text-arena-warning";
  return "text-arena-danger";
}

/**
 * BACKEND INTEGRATION POINT
 * This component renders data from prediction_batch table.
 * Endpoint: GET /api/predictions/:batchId
 * Expected response: { prediction: ModelPrediction }
 */
export function ModelOutputCard({ prediction }: ModelOutputCardProps) {
  const hasManyFights = prediction.fights.length > 6;

  return (
    <div className="arena-card-elevated space-y-4 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <h3 className="font-bold text-sm truncate">{prediction.modelName}</h3>
          <p className="text-[10px] font-mono text-muted-foreground mt-0.5 truncate">
            {prediction.batchId} • {new Date(prediction.timestamp).toLocaleString()}
          </p>
        </div>
        <div className={`text-lg font-bold font-mono shrink-0 ml-3 ${confidenceColor(prediction.eventSummary.overallCardConfidence)}`}>
          {prediction.eventSummary.overallCardConfidence}%
        </div>
      </div>

      {/* Fight Predictions */}
      <div className={hasManyFights ? "flex-1 min-h-0" : ""}>
        <ScrollArea className={hasManyFights ? "h-[400px]" : ""}>
          <div className="space-y-2 pr-1">
            {prediction.fights.map((fight) => (
              <div key={fight.fightId} className="p-3 rounded-xl bg-secondary/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="text-xs text-muted-foreground truncate">
                      {fight.fighterA} vs {fight.fighterB}
                    </span>
                    {fight.strongestPlay && (
                      <span className="arena-badge-gold text-[9px] shrink-0">
                        <Zap className="w-2.5 h-2.5" /> Strongest
                      </span>
                    )}
                    {fight.fade && (
                      <span className="arena-badge-danger text-[9px] shrink-0">
                        <AlertTriangle className="w-2.5 h-2.5" /> Fade
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-bold font-mono shrink-0 ${confidenceColor(fight.confidence)}`}>
                    {fight.confidence}%
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm">{fight.predictedWinner}</span>
                  <span className="arena-badge-muted text-[9px]">{fight.method}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed break-words">
                  {fight.reasoning}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2 pt-2 border-t border-border/40">
                  {(fight as any).upsetRisk && (
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${(fight as any).upsetRisk === 'high' ? 'bg-red-500/20 text-red-500 border border-red-500/30' : (fight as any).upsetRisk === 'medium' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : 'bg-green-500/20 text-green-500 border border-green-500/30'}`}>
                      Risk: {(fight as any).upsetRisk}
                    </span>
                  )}
                  {(fight as any).valueBet && (fight as any).valueBet !== 'none' && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide bg-primary/20 text-primary border border-primary/30">
                      Value: {(fight as any).valueBet}
                    </span>
                  )}
                  {(fight as any).keyFactor && (
                    <span className="text-[10px] italic text-muted-foreground w-full block mt-1">
                      <span className="font-semibold not-italic">Key Factor:</span> {(fight as any).keyFactor}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Event Summary */}
      <div className="p-3 rounded-xl bg-primary/5 border border-primary/10 space-y-2">
        <h4 className="arena-section-title mb-2 flex items-center gap-1.5">
          <Target className="w-3 h-3" /> Event Summary
        </h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Top Pick</span>
            <p className="font-medium truncate">{prediction.eventSummary.highestConfidencePick}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Best Underdog</span>
            <p className="font-medium truncate">{prediction.eventSummary.bestUnderdog}</p>
          </div>
          <div className="col-span-2">
            <span className="text-muted-foreground">Avoid</span>
            <p className="font-medium">{prediction.eventSummary.avoidSpots.join(", ")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
