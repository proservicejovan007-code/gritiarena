import { motion } from "framer-motion";
import { Zap, AlertTriangle, ChevronRight } from "lucide-react";
import type { FightPrediction } from "@/types";

interface FightListItemProps {
    fight: FightPrediction;
    index: number;
    onClick: () => void;
}

function confidenceColor(confidence: number): string {
    if (confidence >= 80) return "text-arena-success";
    if (confidence >= 65) return "text-arena-warning";
    return "text-arena-danger";
}

export function FightListItem({ fight, index, onClick }: FightListItemProps) {
    return (
        <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.04 }}
            onClick={onClick}
            className="w-full text-left p-3.5 rounded-xl bg-secondary/30 hover:bg-secondary/60 border border-transparent hover:border-border transition-all duration-200 group"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="text-[10px] font-mono text-muted-foreground/50 w-5 text-center shrink-0">
                        #{index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium truncate">
                                {fight.fighterA}
                                <span className="text-muted-foreground mx-1.5 text-xs">vs</span>
                                {fight.fighterB}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground font-medium">
                                Pick: <span className="text-foreground">{fight.predictedWinner}</span>
                            </span>
                            <span className="arena-badge-muted text-[8px]">{fight.method}</span>
                            {fight.strongestPlay && (
                                <span className="arena-badge-gold text-[8px]">
                                    <Zap className="w-2 h-2" /> Best
                                </span>
                            )}
                            {fight.fade && (
                                <span className="arena-badge-danger text-[8px]">
                                    <AlertTriangle className="w-2 h-2" /> Fade
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-sm font-bold font-mono ${confidenceColor(fight.confidence)}`}>
                        {fight.confidence}%
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                </div>
            </div>
        </motion.button>
    );
}
