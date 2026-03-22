import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useArenaStore } from "@/stores/arenaStore";
import { DatePickerField } from "@/components/predictions/DatePickerField";
import { ModelMultiSelect } from "@/components/predictions/ModelMultiSelect";
import { FightRow } from "@/components/predictions/FightRow";
import { ModelOutputCard } from "@/components/predictions/ModelOutputCard";
import { EventSelector } from "@/components/EventSelector";

const Predictions = () => {
  const {
    events,
    currentEventId,
    currentEventName,
    loadingEvents,
    fights,
    predictions,
    loadingFights,
    loadingPredictions,
    isRunning,
    models,
    prompts,
    selectedModelId,
    selectedPromptId,
    loadingModels,
    fetchEvents,
    fetchModels,
    setSelectedModelId,
    setSelectedPromptId,
    setCurrentEventId,
    setCurrentEventName,
    fetchFights,
    fetchPredictions,
    clearEventData,
    runArena,
  } = useArenaStore();

  const [searchParams, setSearchParams] = useSearchParams();

  // Load models + prompts once on mount
  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  // Load events on mount
  useEffect(() => {
    fetchEvents();

    const eventIdFromUrl = searchParams.get('event');
    if (eventIdFromUrl) {
      const event = events.find(e => e.id === eventIdFromUrl);
      if (event) {
        setCurrentEventId(eventIdFromUrl);
        setCurrentEventName(event.name);
        fetchFights(eventIdFromUrl);
        fetchPredictions(eventIdFromUrl);
      } else if (events.length > 0) {
        const latestEvent = events[0];
        setCurrentEventId(latestEvent.id);
        setCurrentEventName(latestEvent.name);
        setSearchParams({ event: latestEvent.id });
        fetchFights(latestEvent.id);
        fetchPredictions(latestEvent.id);
      }
    } else if (events.length > 0 && !currentEventId) {
      const latestEvent = events[0];
      setCurrentEventId(latestEvent.id);
      setCurrentEventName(latestEvent.name);
      setSearchParams({ event: latestEvent.id });
      fetchFights(latestEvent.id);
      fetchPredictions(latestEvent.id);
    }
  }, [events, fetchEvents, searchParams]);

  // Handle event change
  const handleEventChange = useCallback(async (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      clearEventData();
      setCurrentEventId(eventId);
      setCurrentEventName(event.name);
      setSearchParams({ event: eventId });
      await fetchFights(eventId);
      await fetchPredictions(eventId);
    }
  }, [events, setCurrentEventId, setCurrentEventName, setSearchParams, clearEventData, fetchFights, fetchPredictions]);

  // Run arena with selected model + prompt
  const handleRunArena = useCallback(async () => {
    if (currentEventId && selectedModelId && selectedPromptId) {
      await runArena(currentEventId, selectedModelId, selectedPromptId);
    }
  }, [currentEventId, selectedModelId, selectedPromptId, runArena]);

  const canRun = currentEventId && selectedModelId && selectedPromptId && !isRunning;

  return (
    <div className="space-y-6">
      <EventSelector 
        events={events} 
        currentEventId={currentEventId} 
        loading={loadingEvents}
        onEventChange={handleEventChange}
      />
      
      {/* Event Configuration */}
      <div className="arena-card space-y-4">
        <h2 className="arena-section-title">Event Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Event Name</label>
            <Input
              placeholder="Select an event"
              value={currentEventName || ""}
              readOnly
              className="arena-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Fights</label>
            <Input
              value={`${fights.length} fights`}
              readOnly
              className="arena-input text-xs"
            />
          </div>

          {/* Model selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              AI Model {loadingModels && <span className="text-[10px] text-muted-foreground">loading...</span>}
            </label>
            <select
              value={selectedModelId ?? ""}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="" disabled>Select model…</option>
              {models.map((m: any) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Prompt selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Prompt Version</label>
            <select
              value={selectedPromptId ?? ""}
              onChange={(e) => setSelectedPromptId(e.target.value)}
              disabled={!selectedModelId || prompts.length === 0}
              className="w-full h-9 px-3 text-xs rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
            >
              <option value="" disabled>
                {!selectedModelId ? "Select model first" : prompts.length === 0 ? "No prompts found" : "Select prompt…"}
              </option>
              {prompts.map((p: any) => (
                <option key={p.id} value={p.id}>v{p.version}</option>
              ))}
            </select>
          </div>
        </div>
      </div>


      {/* Fight Card */}
      <div className="arena-card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="arena-section-title mb-0">Fight Card</h2>
            {fights.length > 0 && (
              <span className="arena-badge-primary text-[10px]">{fights.length} fights</span>
            )}
          </div>
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
          {loadingFights ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Loading fights...
            </div>
          ) : fights.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {currentEventId ? 'No fights available for this event' : 'Select an event to view fights'}
            </div>
          ) : (
            fights.map((fight, idx) => (
              <div key={fight.id || idx} className="p-3 border rounded-lg bg-muted/30">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{fight.fighterA} vs {fight.fighterB}</div>
                  <div className="text-xs text-muted-foreground capitalize">Main Card</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Run Button */}
      <motion.div whileTap={canRun ? { scale: 0.98 } : undefined}>
        <Button
          size="lg"
          className="w-full h-14 text-base font-bold gap-3 rounded-2xl"
          disabled={!canRun}
          onClick={handleRunArena}
        >
          {isRunning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Running Arena...
            </>
          ) : (
            <>
              <Swords className="w-5 h-5" />
              Run Official Predictions
            </>
          )}
        </Button>
      </motion.div>

      {/* Results */}
      <AnimatePresence>
        {!loadingPredictions && predictions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="arena-section-title mb-0">Official Predictions</h2>
              <span className="arena-badge-primary text-[10px]">{predictions.length} predictions</span>
            </div>
            <div className={`grid gap-4 ${
              predictions.length === 1 ? "grid-cols-1" :
              predictions.length === 2 ? "grid-cols-1 lg:grid-cols-2" :
              "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
            }`}>
              {predictions.map((prediction, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.12 }}
                >
                  <ModelOutputCard prediction={prediction} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {loadingPredictions && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Loading predictions...
        </div>
      )}
    </div>
  );
};

export default Predictions;