import { motion } from "framer-motion";
import { ArrowLeft, User, Swords, Target, Zap, AlertTriangle, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FightPrediction } from "@/types";

interface FightDetailViewProps {
    fight: FightPrediction;
    modelName: string;
    onBack: () => void;
}

function FighterPanel({ name, side, fight }: { name: string; side: "left" | "right"; fight: FightPrediction }) {
    const snapshot = (fight as any).inputSnapshot;
    const fighter = side === "left" ? snapshot?.fighterA : snapshot?.fighterB;
    const s = fighter?.stats;

    return (
        <div className="arena-card space-y-4 flex-1">
            <div className={`flex items-center gap-3 ${side === "right" ? "flex-row-reverse text-right" : ""}`}>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                    <h3 className="font-bold text-lg truncate">{name}</h3>
                    {fighter && (
                        <div className={`flex items-center gap-2 mt-0.5 ${side === "right" ? "justify-end" : ""}`}>
                            <span className="text-xs text-muted-foreground">{fighter.division}</span>
                            <span className="text-xs font-mono text-muted-foreground">{fighter.record}</span>
                        </div>
                    )}
                </div>
            </div>

            {s ? (
                <div className="space-y-3">
                    {/* Striking */}
                    <div className="space-y-2">
                        <p className="arena-label">Striking</p>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                            <StatRow label="SLpM" value={s.strikesLandedPerMin.toFixed(2)} />
                            <StatRow label="Accuracy" value={`${s.strikingAccuracy}%`} />
                        </div>
                    </div>

                    <div className="arena-divider" />

                    {/* Grappling */}
                    <div className="space-y-2">
                        <p className="arena-label">Grappling</p>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                            <StatRow label="TD Avg" value={s.takedownAvg.toFixed(2)} />
                            <StatRow label="TD Def" value={`${s.takedownDefense}%`} />
                            <StatRow label="Sub Avg" value={s.submissionAvg.toFixed(1)} />
                        </div>
                    </div>

                    <div className="arena-divider" />

                    {/* Physical */}
                    <div className="space-y-2">
                        <p className="arena-label">Physical</p>
                        <div className="grid grid-cols-3 gap-2">
                            <StatRow label="Age" value={String(s.age)} />
                            <StatRow label="Reach" value={`${s.reach}"`} />
                            <StatRow label="Stance" value={s.stance} />
                        </div>
                    </div>

                    {/* Summary */}
                    {fighter.summary && (
                        <>
                            <div className="arena-divider" />
                            <div className="space-y-1.5">
                                <p className="arena-label">AI Summary</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">{fighter.summary}</p>
                            </div>
                        </>
                    )}
                </div>
            ) : (
                <div className="text-center py-6 text-muted-foreground text-xs">
                    Fighter data not found in profiles.
                </div>
            )}
        </div>
    );
}

function StatRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">{label}</span>
            <span className="text-xs font-mono font-semibold">{value}</span>
        </div>
    );
}

function confidenceColor(confidence: number): string {
    if (confidence >= 80) return "text-arena-success";
    if (confidence >= 65) return "text-arena-warning";
    return "text-arena-danger";
}

export function FightDetailView({ fight, modelName, onBack }: FightDetailViewProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
        >
            {/* Back button */}
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground" onClick={onBack}>
                <ArrowLeft className="w-3.5 h-3.5" /> Back to fights
            </Button>

            {/* Fight Header */}
            <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-4">
                    <span className="text-lg font-bold">{fight.fighterA}</span>
                    <span className="text-xs font-bold text-muted-foreground uppercase">vs</span>
                    <span className="text-lg font-bold">{fight.fighterB}</span>
                </div>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                    <span className="arena-badge-primary text-[9px]">{modelName}</span>
                    {fight.strongestPlay && (
                        <span className="arena-badge-gold text-[9px]">
                            <Zap className="w-2.5 h-2.5" /> Strongest Play
                        </span>
                    )}
                    {fight.fade && (
                        <span className="arena-badge-danger text-[9px]">
                            <AlertTriangle className="w-2.5 h-2.5" /> Fade
                        </span>
                    )}
                </div>
            </div>

            {/* Fighter Panels Side by Side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <FighterPanel name={fight.fighterA} side="left" fight={fight} />
                <FighterPanel name={fight.fighterB} side="right" fight={fight} />
            </div>

            {/* AI Prediction Output */}
            <div className="arena-card-glow space-y-4">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Trophy className="w-4 h-4 text-primary" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-wide">AI Prediction</h3>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                        <p className="arena-label">Predicted Winner</p>
                        <p className="text-base font-bold mt-1 arena-glow-text">{fight.predictedWinner}</p>
                    </div>
                    <div>
                        <p className="arena-label">Method</p>
                        <p className="text-sm font-semibold mt-1">{fight.method}</p>
                    </div>
                    <div>
                        <p className="arena-label">Confidence</p>
                        <p className={`text-2xl font-bold font-mono mt-1 ${confidenceColor(fight.confidence)}`}>
                            {fight.confidence}%
                        </p>
                    </div>
                    <div>
                        <p className="arena-label">Flags</p>
                        <div className="flex gap-1.5 mt-1.5">
                            {fight.strongestPlay && <span className="arena-badge-gold text-[9px]">Strongest</span>}
                            {fight.fade && <span className="arena-badge-danger text-[9px]">Fade</span>}
                            {!fight.strongestPlay && !fight.fade && <span className="text-xs text-muted-foreground">None</span>}
                        </div>
                    </div>
                </div>

                <div className="arena-divider" />

                <div>
                    <p className="arena-label mb-2">Reasoning</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{fight.reasoning}</p>
                </div>
            </div>
        </motion.div>
    );
}
