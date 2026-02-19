import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Swords, Target, Shield, Activity, TrendingUp, Edit3, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_FIGHTERS } from "@/data/mock";
import { useState } from "react";
import type { Fighter } from "@/types";

function StatBar({ label, value, max, variant = "default" }: {
    label: string;
    value: number;
    max: number;
    variant?: "default" | "gold" | "success";
}) {
    const pct = Math.min((value / max) * 100, 100);
    const fillClass =
        variant === "gold" ? "arena-stat-bar-fill-gold" :
            variant === "success" ? "arena-stat-bar-fill-success" :
                "arena-stat-bar-fill";

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between">
                <span className="arena-label">{label}</span>
                <span className="text-sm font-bold font-mono text-foreground">{value}{typeof max === "number" && max === 100 ? "%" : ""}</span>
            </div>
            <div className="arena-stat-bar">
                <motion.div
                    className={fillClass}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                />
            </div>
        </div>
    );
}

function StatBlock({ title, icon, children }: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className="arena-card space-y-4">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    {icon}
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wide">{title}</h3>
            </div>
            <div className="space-y-3">
                {children}
            </div>
        </div>
    );
}

const FighterProfilePage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const fighter = MOCK_FIGHTERS.find((f) => f.id === id);
    const [editingSummary, setEditingSummary] = useState(false);
    const [summary, setSummary] = useState(fighter?.summary ?? "");

    if (!fighter) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <p className="text-muted-foreground">Fighter not found.</p>
                <Button variant="outline" onClick={() => navigate("/fighters")}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Profiles
                </Button>
            </div>
        );
    }

    const s = fighter.stats;

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="arena-breadcrumb">
                <span className="arena-breadcrumb-item" onClick={() => navigate("/fighters")}>Fighter Profiles</span>
                <span className="arena-breadcrumb-separator">/</span>
                <span className="arena-breadcrumb-active">{fighter.name}</span>
            </div>

            {/* Hero Section */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="arena-card-glow"
            >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                        <h1 className="arena-page-title arena-glow-text">{fighter.name}</h1>
                        <div className="flex items-center gap-3 flex-wrap">
                            <span className="arena-badge-primary text-xs">{fighter.division}</span>
                            <span className="text-sm font-mono font-bold text-foreground">{fighter.record}</span>
                            <span className="text-sm text-muted-foreground">{s.stance}</span>
                            <span className="text-sm text-muted-foreground">Age {s.age}</span>
                            <span className="text-sm text-muted-foreground">Reach {s.reach}"</span>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" className="shrink-0" onClick={() => navigate("/fighters")}>
                        <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back
                    </Button>
                </div>
            </motion.div>

            {/* Stat Blocks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
                {/* Striking Stats */}
                <StatBlock title="Striking" icon={<Swords className="w-4 h-4 text-primary" />}>
                    <StatBar label="Strikes Landed / Min" value={s.strikesLandedPerMin} max={10} />
                    <StatBar label="Striking Accuracy" value={s.strikingAccuracy} max={100} />
                    {s.strikesAbsorbedPerMin !== undefined && (
                        <StatBar label="Strikes Absorbed / Min" value={s.strikesAbsorbedPerMin} max={10} />
                    )}
                    {s.strikingDefense !== undefined && (
                        <StatBar label="Striking Defense" value={s.strikingDefense} max={100} variant="success" />
                    )}
                </StatBlock>

                {/* Grappling Stats */}
                <StatBlock title="Grappling" icon={<Target className="w-4 h-4 text-primary" />}>
                    <StatBar label="Takedown Average" value={s.takedownAvg} max={6} variant="gold" />
                    <StatBar label="Takedown Defense" value={s.takedownDefense} max={100} variant="success" />
                    <StatBar label="Submission Average" value={s.submissionAvg} max={3} />
                </StatBlock>

                {/* Physical Attributes */}
                <StatBlock title="Physical" icon={<Activity className="w-4 h-4 text-primary" />}>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <p className="arena-label">Age</p>
                            <p className="text-2xl font-bold font-mono mt-1">{s.age}</p>
                        </div>
                        <div className="text-center">
                            <p className="arena-label">Reach</p>
                            <p className="text-2xl font-bold font-mono mt-1">{s.reach}"</p>
                        </div>
                        <div className="text-center">
                            <p className="arena-label">Stance</p>
                            <p className="text-lg font-bold mt-1">{s.stance}</p>
                        </div>
                    </div>
                </StatBlock>

                {/* Betting / Market Data */}
                <StatBlock title="Market Data" icon={<TrendingUp className="w-4 h-4 text-primary" />}>
                    {fighter.betting ? (
                        <div className="grid grid-cols-2 gap-4">
                            {fighter.betting.moneyline !== undefined && (
                                <div>
                                    <p className="arena-label">Moneyline</p>
                                    <p className="text-xl font-bold font-mono mt-1">
                                        {fighter.betting.moneyline > 0 ? "+" : ""}{fighter.betting.moneyline}
                                    </p>
                                </div>
                            )}
                            {fighter.betting.impliedProbability !== undefined && (
                                <div>
                                    <p className="arena-label">Implied Probability</p>
                                    <p className="text-xl font-bold font-mono mt-1">{fighter.betting.impliedProbability}%</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-4 text-muted-foreground text-xs">
                            <p>No market data available.</p>
                            <p className="mt-1 text-[10px]">Betting data will populate when imported.</p>
                        </div>
                    )}
                </StatBlock>
            </div>

            {/* AI Summary Block */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
            >
                <StatBlock title="AI Summary" icon={<Shield className="w-4 h-4 text-primary" />}>
                    {editingSummary ? (
                        <div className="space-y-3">
                            <Textarea
                                value={summary}
                                onChange={(e) => setSummary(e.target.value)}
                                className="arena-input font-mono text-xs min-h-[100px] resize-y"
                                placeholder="Write fighter summary..."
                            />
                            <div className="flex gap-2">
                                <Button size="sm" className="gap-1.5 text-xs" onClick={() => setEditingSummary(false)}>
                                    <Save className="w-3 h-3" /> Save
                                </Button>
                                <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSummary(fighter.summary); setEditingSummary(false); }}>
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div
                            className="p-4 rounded-xl bg-secondary/50 text-sm text-muted-foreground leading-relaxed cursor-pointer hover:bg-secondary/70 transition-colors group"
                            onClick={() => setEditingSummary(true)}
                        >
                            <p>{summary || fighter.summary}</p>
                            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-muted-foreground/60 group-hover:text-primary transition-colors">
                                <Edit3 className="w-3 h-3" /> Click to edit
                            </div>
                        </div>
                    )}
                </StatBlock>
            </motion.div>

            {/* Last Import */}
            <div className="text-center text-[10px] font-mono text-muted-foreground/40 py-2">
                Last imported: {new Date(fighter.lastImport).toLocaleString()}
            </div>
        </div>
    );
};

export default FighterProfilePage;
