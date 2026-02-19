import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, Search, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MOCK_HISTORY } from "@/data/mock";
import type { PredictionEvent } from "@/types";
import { ModelOutputCard } from "@/components/predictions/ModelOutputCard";

/**
 * IMPORTANT:
 * This screen must never allow edit functionality.
 * Backend must enforce immutability at DB level.
 *
 * BACKEND INTEGRATION POINT
 * Endpoint: GET /api/history
 * Expected payload: { filters?: { model?: string, search?: string } }
 * Expected response: { events: PredictionEvent[] }
 */

const History = () => {
  const [selectedEvent, setSelectedEvent] = useState<PredictionEvent | null>(MOCK_HISTORY[0] ?? null);
  const [searchTerm, setSearchTerm] = useState("");
  const [modelFilter, setModelFilter] = useState("all");

  const filteredEvents = MOCK_HISTORY.filter((evt) => {
    const matchesSearch = evt.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesModel = modelFilter === "all" || evt.models.includes(modelFilter);
    return matchesSearch && matchesModel;
  });

  const allModels = [...new Set(MOCK_HISTORY.flatMap((e) => e.models))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">History</h1>
          <p className="text-sm text-muted-foreground mt-1">Immutable prediction ledger. Read-only.</p>
        </div>
        <div className="arena-badge-success">
          <Shield className="w-3 h-3" /> Verified Immutable
        </div>
      </div>

      <div className="flex gap-6 min-h-[600px]">
        {/* Left Panel — Event List */}
        <div className="w-72 shrink-0 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="arena-input pl-9 text-sm"
            />
          </div>
          <Select value={modelFilter} onValueChange={setModelFilter}>
            <SelectTrigger className="arena-input text-sm">
              <SelectValue placeholder="All models" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Models</SelectItem>
              {allModels.map((m) => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <ScrollArea className="h-[500px]">
            <div className="space-y-1 pr-2">
              {filteredEvents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No events match your filters.
                </div>
              ) : (
                filteredEvents.map((evt) => (
                  <button
                    key={evt.id}
                    onClick={() => setSelectedEvent(evt)}
                    className={`w-full text-left px-3 py-3 rounded-xl text-sm transition-colors ${
                      selectedEvent?.id === evt.id
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-secondary text-foreground"
                    }`}
                  >
                    <div className="font-medium truncate">{evt.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 font-mono">
                      {evt.date} • {evt.models.length} models • {evt.predictions.reduce((a, p) => a + p.fights.length, 0)} fights
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel — Detail */}
        <div className="flex-1 min-w-0 space-y-4">
          {selectedEvent ? (
            <motion.div
              key={selectedEvent.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div className="arena-card">
                <h2 className="arena-section-title">Event Metadata</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground text-xs">Event</span>
                    <p className="font-medium break-words">{selectedEvent.name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-xs">Date</span>
                    <p className="font-mono">{selectedEvent.date}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-xs">Run ID</span>
                    <p className="font-mono text-xs break-all">{selectedEvent.runId}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-xs">Status</span>
                    <p className="mt-1"><span className="arena-badge-success text-[10px]">{selectedEvent.status}</span></p>
                  </div>
                </div>
              </div>

              {/* Snapshot JSON */}
              <details className="arena-card group">
                <summary className="arena-section-title mb-0 cursor-pointer flex items-center gap-2">
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-open:rotate-90" />
                  Snapshot JSON
                </summary>
                <pre className="mt-3 text-xs font-mono bg-secondary p-4 rounded-xl overflow-auto max-h-60 text-muted-foreground">
                  {JSON.stringify(selectedEvent, null, 2)}
                </pre>
              </details>

              {/* Memory Used */}
              <details className="arena-card group">
                <summary className="arena-section-title mb-0 cursor-pointer flex items-center gap-2">
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-open:rotate-90" />
                  Memory Used
                </summary>
                <pre className="mt-3 text-xs font-mono bg-secondary p-4 rounded-xl overflow-auto max-h-40 text-muted-foreground">
                  {JSON.stringify({ note: "Memory snapshot unavailable in mock mode. Backend will populate this from memory_entries table at batch execution time." }, null, 2)}
                </pre>
              </details>

              {/* AI Outputs */}
              <div className={`grid gap-4 ${
                selectedEvent.predictions.length === 1 ? "grid-cols-1" :
                selectedEvent.predictions.length === 2 ? "grid-cols-1 lg:grid-cols-2" :
                "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
              }`}>
                {selectedEvent.predictions.map((pred) => (
                  <ModelOutputCard key={pred.modelId} prediction={pred} />
                ))}
              </div>
            </motion.div>
          ) : (
            <div className="flex items-center justify-center h-96 text-muted-foreground text-sm">
              Select an event to view details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;
