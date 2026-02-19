import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Search, ChevronRight, Cpu } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MOCK_HISTORY } from "@/data/mock";
import type { PredictionEvent, FightPrediction, ModelPrediction } from "@/types";
import { EventCard } from "@/components/history/EventCard";
import { FightListItem } from "@/components/history/FightListItem";
import { FightDetailView } from "@/components/history/FightDetailView";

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

type DrillLevel = "events" | "fights" | "detail";

const History = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<PredictionEvent | null>(null);
  const [selectedModelPrediction, setSelectedModelPrediction] = useState<ModelPrediction | null>(null);
  const [selectedFight, setSelectedFight] = useState<FightPrediction | null>(null);
  const [drillLevel, setDrillLevel] = useState<DrillLevel>("events");

  // Get all unique models across all events
  const allModels = useMemo(() => {
    const modelMap = new Map<string, string>();
    MOCK_HISTORY.forEach((evt) => {
      evt.predictions.forEach((pred) => {
        modelMap.set(pred.modelId, pred.modelName);
      });
    });
    return Array.from(modelMap.entries()).map(([id, name]) => ({ id, name }));
  }, []);

  // Filter events
  const filteredEvents = useMemo(() => {
    let events = [...MOCK_HISTORY];

    if (searchTerm) {
      events = events.filter((e) => e.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    if (selectedModelId) {
      events = events.filter((e) =>
        e.predictions.some((p) => p.modelId === selectedModelId)
      );
    }

    // Sort newest first
    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [searchTerm, selectedModelId]);

  // Drill into an event
  const selectEvent = (evt: PredictionEvent) => {
    setSelectedEvent(evt);
    // If a model is selected, show that model's fights directly
    if (selectedModelId) {
      const modelPred = evt.predictions.find((p) => p.modelId === selectedModelId);
      if (modelPred) {
        setSelectedModelPrediction(modelPred);
        setDrillLevel("fights");
        return;
      }
    }
    // If only one model, auto-select it
    if (evt.predictions.length === 1) {
      setSelectedModelPrediction(evt.predictions[0]);
      setDrillLevel("fights");
      return;
    }
    // Otherwise show model selection for this event
    setSelectedModelPrediction(null);
    setDrillLevel("fights");
  };

  // Select a model's prediction within an event
  const selectModelPrediction = (pred: ModelPrediction) => {
    setSelectedModelPrediction(pred);
  };

  // Drill into a specific fight
  const selectFight = (fight: FightPrediction) => {
    setSelectedFight(fight);
    setDrillLevel("detail");
  };

  // Navigation
  const goBackToEvents = () => {
    setSelectedEvent(null);
    setSelectedModelPrediction(null);
    setSelectedFight(null);
    setDrillLevel("events");
  };

  const goBackToFights = () => {
    setSelectedFight(null);
    setDrillLevel("fights");
  };

  // Breadcrumb
  const breadcrumb = (
    <div className="arena-breadcrumb">
      <span
        className={drillLevel === "events" ? "arena-breadcrumb-active" : "arena-breadcrumb-item"}
        onClick={goBackToEvents}
      >
        Ledger
      </span>
      {selectedEvent && (
        <>
          <span className="arena-breadcrumb-separator">/</span>
          <span
            className={drillLevel === "fights" && !selectedFight ? "arena-breadcrumb-active" : "arena-breadcrumb-item"}
            onClick={goBackToFights}
          >
            {selectedEvent.name}
          </span>
        </>
      )}
      {selectedFight && (
        <>
          <span className="arena-breadcrumb-separator">/</span>
          <span className="arena-breadcrumb-active">
            {selectedFight.fighterA} vs {selectedFight.fighterB}
          </span>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="arena-page-title">History</h1>
          <p className="arena-page-subtitle">Immutable prediction ledger. Read-only.</p>
        </div>
        <div className="arena-badge-success">
          <Shield className="w-3 h-3" /> Verified Immutable
        </div>
      </div>

      {/* Breadcrumb */}
      {breadcrumb}

      {/* Model filter pills */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-muted-foreground font-medium mr-1">Model:</span>
        <button
          onClick={() => setSelectedModelId(null)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${!selectedModelId
              ? "bg-primary/15 text-primary border border-primary/20"
              : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground border border-transparent"
            }`}
        >
          All
        </button>
        {allModels.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelectedModelId(selectedModelId === m.id ? null : m.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${selectedModelId === m.id
                ? "bg-primary/15 text-primary border border-primary/20"
                : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground border border-transparent"
              }`}
          >
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3 h-3" /> {m.name}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Level 1: Event List */}
        {drillLevel === "events" && (
          <motion.div
            key="events"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Search */}
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="arena-input pl-9 text-sm"
              />
            </div>

            {/* Event Grid */}
            {filteredEvents.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground text-sm">
                No events match your filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredEvents.map((evt, i) => (
                  <motion.div
                    key={evt.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.05 }}
                  >
                    <EventCard
                      event={evt}
                      isActive={false}
                      onClick={() => selectEvent(evt)}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Level 2: Fight List (within selected event) */}
        {drillLevel === "fights" && selectedEvent && (
          <motion.div
            key="fights"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Event metadata */}
            <div className="arena-card">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="arena-label">Event</span>
                  <p className="arena-value break-words">{selectedEvent.name}</p>
                </div>
                <div>
                  <span className="arena-label">Date</span>
                  <p className="arena-value font-mono">{selectedEvent.date}</p>
                </div>
                <div>
                  <span className="arena-label">Run ID</span>
                  <p className="arena-value font-mono text-xs break-all">{selectedEvent.runId}</p>
                </div>
                <div>
                  <span className="arena-label">Status</span>
                  <p className="mt-1"><span className="arena-badge-success text-[10px]">{selectedEvent.status}</span></p>
                </div>
              </div>
            </div>

            {/* Model selector tabs (if event has multiple models and no model filter) */}
            {!selectedModelId && selectedEvent.predictions.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {selectedEvent.predictions.map((pred) => (
                  <button
                    key={pred.modelId}
                    onClick={() => selectModelPrediction(pred)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedModelPrediction?.modelId === pred.modelId
                        ? "bg-primary/15 text-primary border border-primary/20"
                        : "bg-secondary/50 text-muted-foreground hover:bg-secondary border border-transparent"
                      }`}
                  >
                    {pred.modelName}
                  </button>
                ))}
              </div>
            )}

            {/* Fight list */}
            {selectedModelPrediction ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="arena-section-title mb-0">
                    {selectedModelPrediction.modelName} — {selectedModelPrediction.fights.length} fights
                  </h3>
                  <span className="arena-badge-muted text-[9px]">
                    Batch: {selectedModelPrediction.batchId}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {selectedModelPrediction.fights.map((fight, i) => (
                    <FightListItem
                      key={fight.fightId}
                      fight={fight}
                      index={i}
                      onClick={() => selectFight(fight)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground text-sm">
                Select a model above to view its fight predictions.
              </div>
            )}
          </motion.div>
        )}

        {/* Level 3: Fight Detail */}
        {drillLevel === "detail" && selectedFight && selectedModelPrediction && (
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.2 }}
          >
            <FightDetailView
              fight={selectedFight}
              modelName={selectedModelPrediction.modelName}
              onBack={goBackToFights}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default History;
