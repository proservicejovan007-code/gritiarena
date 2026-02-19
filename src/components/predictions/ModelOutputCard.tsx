import { Zap, AlertTriangle, TrendingUp, Target } from "lucide-react";
import type { ModelPrediction } from "@/types";

interface ModelOutputCardProps {
  prediction: ModelPrediction;
}

function confidenceColor(confidence: number): string {
  if (confidence >= 80) return "text-arena-success";
  if (confidence >= 65) return "text-arena-warning";
  return "text-arena-danger";
}

function confidenceBg(confidence: number): string {
  if (confidence >= 80) return "bg-arena-success/15";
  if (confidence >= 65) return "bg-arena-warning/15";
  return "bg-arena-danger/15";
}

export function ModelOutputCard({ prediction }: ModelOutputCardProps) {
  // TODO: Render response from prediction_batch table
  return (
    <div className="arena-card-elevated space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-sm">{prediction.modelName}</h3>
          <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
            {prediction.batchId} • {new Date(prediction.timestamp).toLocaleString()}
          </p>
        </div>
        <div className={`text-lg font-bold font-mono ${confidenceColor(prediction.eventSummary.overallCardConfidence)}`}>
          {prediction.eventSummary.overallCardConfidence}%
        </div>
      </div>

      {/* Fight Predictions */}
      <div className="space-y-2">
        {prediction.fights.map((fight) => (
          <div
            key={fight.fightId}
            className="p-3 rounded-xl bg-secondary/50 space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {fight.fighterA} vs {fight.fighterB}
                </span>
                {fight.strongestPlay && (
                  <span className="arena-badge-gold text-[9px]">
                    <Zap className="w-2.5 h-2.5" /> Strongest
                  </span>
                )}
                {fight.fade && (
                  <span className="arena-badge-danger text-[9px]">
                    <AlertTriangle className="w-2.5 h-2.5" /> Fade
                  </span>
                )}
              </div>
              <span className={`text-xs font-bold font-mono ${confidenceColor(fight.confidence)}`}>
                {fight.confidence}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-sm">{fight.predictedWinner}</span>
              <span className={`arena-badge-muted text-[9px]`}>{fight.method}</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">{fight.reasoning}</p>
          </div>
        ))}
      </div>

      {/* Event Summary */}
      <div className="p-3 rounded-xl bg-primary/5 border border-primary/10 space-y-2">
        <h4 className="arena-section-title mb-2 flex items-center gap-1.5">
          <Target className="w-3 h-3" /> Event Summary
        </h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Top Pick</span>
            <p className="font-medium">{prediction.eventSummary.highestConfidencePick}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Best Underdog</span>
            <p className="font-medium">{prediction.eventSummary.bestUnderdog}</p>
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
