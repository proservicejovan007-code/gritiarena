import { useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Search, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_FIGHTERS } from "@/data/mock";
import { DIVISIONS } from "@/config/constants";
import { useNavigate } from "react-router-dom";
import type { Fighter } from "@/types";

/**
 * BACKEND INTEGRATION POINT
 * Endpoint: GET /api/fighters
 * Expected response: { fighters: Fighter[] }
 */

function FighterCard({ fighter, onClick }: { fighter: Fighter; onClick: () => void }) {
  const s = fighter.stats;
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="arena-card-interactive group"
      onClick={onClick}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-bold text-base truncate group-hover:text-primary transition-colors">
              {fighter.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="arena-badge-primary text-[9px]">{fighter.division}</span>
              <span className="text-xs font-mono text-muted-foreground">{fighter.record}</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary transition-colors shrink-0 mt-1" />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50">
          <div className="text-center">
            <p className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">SLpM</p>
            <p className="text-sm font-bold font-mono mt-0.5">{s.strikesLandedPerMin}</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">TD Avg</p>
            <p className="text-sm font-bold font-mono mt-0.5">{s.takedownAvg}</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">Sub Avg</p>
            <p className="text-sm font-bold font-mono mt-0.5">{s.submissionAvg}</p>
          </div>
        </div>

        {/* Bottom line */}
        <div className="flex items-center justify-between text-[10px] text-muted-foreground/50">
          <span>{s.stance} • {s.reach}" reach</span>
          <span>Age {s.age}</span>
        </div>
      </div>
    </motion.div>
  );
}

const FighterProfiles = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("all");

  const filteredFighters = MOCK_FIGHTERS.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.division.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDivision = divisionFilter === "all" || f.division === divisionFilter;
    return matchesSearch && matchesDivision;
  });

  const divisions = [...new Set(MOCK_FIGHTERS.map((f) => f.division))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="arena-page-title">Fighter Profiles</h1>
          <p className="arena-page-subtitle">
            {MOCK_FIGHTERS.length} fighters loaded. Click to view full profile.
          </p>
        </div>
        <Button variant="destructive" size="sm" className="gap-1.5 text-xs" disabled>
          <RefreshCw className="w-3.5 h-3.5" /> Clear & Re-import
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search fighters..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="arena-input pl-9 text-sm"
          />
        </div>
        <Select value={divisionFilter} onValueChange={setDivisionFilter}>
          <SelectTrigger className="arena-input text-sm w-[200px]">
            <SelectValue placeholder="All Divisions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Divisions</SelectItem>
            {divisions.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Fighter Grid */}
      {filteredFighters.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          No fighters match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredFighters.map((fighter, i) => (
            <motion.div
              key={fighter.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <FighterCard
                fighter={fighter}
                onClick={() => navigate(`/fighters/${fighter.id}`)}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FighterProfiles;
