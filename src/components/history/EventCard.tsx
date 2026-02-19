import { motion } from "framer-motion";
import { Calendar, Cpu, Swords } from "lucide-react";
import type { PredictionEvent } from "@/types";

interface EventCardProps {
    event: PredictionEvent;
    isActive: boolean;
    onClick: () => void;
}

export function EventCard({ event, isActive, onClick }: EventCardProps) {
    const totalFights = event.predictions.reduce((a, p) => a + p.fights.length, 0);

    return (
        <motion.button
            whileHover={{ x: 2 }}
            transition={{ duration: 0.15 }}
            onClick={onClick}
            className={`w-full text-left p-4 rounded-xl transition-all duration-200 ${isActive
                    ? "bg-primary/10 border border-primary/20"
                    : "bg-secondary/30 border border-transparent hover:bg-secondary/60 hover:border-border"
                }`}
        >
            <h4 className={`font-semibold text-sm truncate ${isActive ? "text-primary" : "text-foreground"}`}>
                {event.name}
            </h4>
            <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {event.date}
                </span>
                <span className="flex items-center gap-1">
                    <Cpu className="w-3 h-3" /> {event.models.length} models
                </span>
                <span className="flex items-center gap-1">
                    <Swords className="w-3 h-3" /> {totalFights} fights
                </span>
            </div>
            <div className="mt-2">
                <span className={`arena-badge text-[8px] ${event.status === "complete" ? "bg-[hsl(var(--arena-success)/0.15)] text-[hsl(var(--arena-success))]" :
                        event.status === "running" ? "bg-[hsl(var(--arena-warning)/0.15)] text-[hsl(var(--arena-warning))]" :
                            "bg-muted text-muted-foreground"
                    }`}>
                    {event.status}
                </span>
            </div>
        </motion.button>
    );
}
