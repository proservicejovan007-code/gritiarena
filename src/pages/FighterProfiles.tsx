import { useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_FIGHTERS } from "@/data/mock";
import type { Fighter } from "@/types";

const FighterProfiles = () => {
  const [fighters, setFighters] = useState<Fighter[]>(MOCK_FIGHTERS);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const updateSummary = (id: string, summary: string) => {
    // TODO: Summary saves to fighter_profiles.summary
    setFighters((prev) => prev.map((f) => (f.id === id ? { ...f, summary } : f)));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fighter Profiles</h1>
          <p className="text-sm text-muted-foreground mt-1">Visual verification & summary editing.</p>
        </div>
        <Button variant="destructive" size="sm" className="gap-1.5 text-xs" disabled>
          <RefreshCw className="w-3.5 h-3.5" /> Clear & Re-import Fighters
        </Button>
      </div>

      {/* TODO: Stats come from Excel import */}
      <div className="arena-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-8"></th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fighter</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Division</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Record</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Last Import</th>
            </tr>
          </thead>
          <tbody>
            {fighters.map((fighter) => {
              const isExpanded = expandedId === fighter.id;
              return (
                <motion.tr
                  key={fighter.id}
                  layout
                  className="border-b border-border last:border-0 group"
                >
                  <td className="px-4 py-3" colSpan={5}>
                    <div>
                      <div
                        className="flex items-center cursor-pointer -mx-4 px-4 py-1 hover:bg-secondary/50 rounded-lg transition-colors"
                        onClick={() => setExpandedId(isExpanded ? null : fighter.id)}
                      >
                        <div className="w-8 flex items-center">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 grid grid-cols-4 gap-4">
                          <span className="font-medium">{fighter.name}</span>
                          <span className="text-muted-foreground">{fighter.division}</span>
                          <span className="font-mono text-xs">{fighter.record}</span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {new Date(fighter.lastImport).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 ml-8 space-y-3 pb-2"
                        >
                          <div>
                            <h4 className="arena-section-title">Structured Stats (read-only)</h4>
                            <pre className="text-xs font-mono bg-secondary p-3 rounded-xl text-muted-foreground">
                              {JSON.stringify(fighter.stats, null, 2)}
                            </pre>
                          </div>
                          <div>
                            <h4 className="arena-section-title">Editable Summary</h4>
                            <Textarea
                              value={fighter.summary}
                              onChange={(e) => updateSummary(fighter.id, e.target.value)}
                              className="arena-input font-mono text-xs min-h-[80px]"
                              placeholder="Write fighter summary..."
                            />
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FighterProfiles;
