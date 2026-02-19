import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RefreshCw, ChevronDown, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MOCK_FIGHTERS } from "@/data/mock";
import type { Fighter } from "@/types";

/**
 * BACKEND INTEGRATION POINT
 * Endpoint: GET /api/fighters
 * Expected response: { fighters: Fighter[] }
 *
 * Endpoint: PUT /api/fighters/:id/summary
 * Expected payload: { summary: string }
 * Expected response: { success: boolean }
 *
 * Endpoint: POST /api/fighters/reimport
 * Expected payload: (triggers full re-import from latest Excel)
 * Expected response: { importedCount: number, timestamp: string }
 */

const FighterProfiles = () => {
  const [fighters, setFighters] = useState<Fighter[]>(MOCK_FIGHTERS);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const updateSummary = (id: string, summary: string) => {
    setFighters((prev) => prev.map((f) => (f.id === id ? { ...f, summary } : f)));
  };

  const filteredFighters = fighters.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.division.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fighter Profiles</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Visual verification & summary editing. {fighters.length} fighters loaded.
          </p>
        </div>
        <Button variant="destructive" size="sm" className="gap-1.5 text-xs" disabled>
          <RefreshCw className="w-3.5 h-3.5" /> Clear & Re-import
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search fighters or divisions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="arena-input pl-9 text-sm"
        />
      </div>

      <div className="arena-card overflow-hidden">
        {/* Header Row */}
        <div className="flex items-center px-4 py-3 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          <div className="w-8" />
          <div className="flex-1 grid grid-cols-4 gap-4">
            <span>Fighter</span>
            <span>Division</span>
            <span>Record</span>
            <span>Last Import</span>
          </div>
        </div>

        {/* Rows */}
        <ScrollArea className="max-h-[700px]">
          {filteredFighters.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              No fighters match your search.
            </div>
          ) : (
            filteredFighters.map((fighter) => {
              const isExpanded = expandedId === fighter.id;
              return (
                <div key={fighter.id} className="border-b border-border last:border-0">
                  <div
                    className="flex items-center px-4 py-3 cursor-pointer hover:bg-secondary/30 transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : fighter.id)}
                  >
                    <div className="w-8 flex items-center shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 grid grid-cols-4 gap-4 min-w-0">
                      <span className="font-medium truncate text-sm">{fighter.name}</span>
                      <span className="text-muted-foreground text-sm truncate">{fighter.division}</span>
                      <span className="font-mono text-xs">{fighter.record}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {new Date(fighter.lastImport).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 ml-8 space-y-3">
                          <div>
                            <h4 className="arena-section-title">Structured Stats (read-only)</h4>
                            <pre className="text-xs font-mono bg-secondary p-3 rounded-xl text-muted-foreground overflow-auto">
                              {JSON.stringify(fighter.stats, null, 2)}
                            </pre>
                          </div>
                          <div>
                            <h4 className="arena-section-title">Editable Summary</h4>
                            <Textarea
                              value={fighter.summary}
                              onChange={(e) => updateSummary(fighter.id, e.target.value)}
                              className="arena-input font-mono text-xs min-h-[80px] resize-y"
                              placeholder="Write fighter summary..."
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </ScrollArea>
      </div>
    </div>
  );
};

export default FighterProfiles;
