import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Loader2, Swords, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MOCK_FIGHTERS } from "@/data/mock";
import { DEFAULT_MODELS, UI } from "@/config/constants";
import { useArenaStore } from "@/stores/arenaStore";
import { DatePickerField } from "@/components/predictions/DatePickerField";
import { ModelMultiSelect } from "@/components/predictions/ModelMultiSelect";
import { FightRow } from "@/components/predictions/FightRow";
import { ModelOutputCard } from "@/components/predictions/ModelOutputCard";
import { makeMockPrediction } from "@/lib/predictions";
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
    fetchEvents,
    setCurrentEventId,
    setCurrentEventName,
    fetchFights,
    fetchPredictions,
    clearEventData,
    runArena,
  } = useArenaStore();

  // Handle URL parameters
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize from URL on mount
  useEffect(() => {
    fetchEvents();
    
    const eventIdFromUrl = searchParams.get('event');
    if (eventIdFromUrl) {
      // Find the event in the fetched events
      const event = events.find(e => e.id === eventIdFromUrl);
      if (event) {
        setCurrentEventId(eventIdFromUrl);
        setCurrentEventName(event.name);
        // Fetch data for this event
        fetchFights(eventIdFromUrl);
        fetchPredictions(eventIdFromUrl);
      } else {
        // If event not found in URL, default to latest event
        if (events.length > 0) {
          const latestEvent = events[0];
          setCurrentEventId(latestEvent.id);
          setCurrentEventName(latestEvent.name);
          setSearchParams({ event: latestEvent.id });
          fetchFights(latestEvent.id);
          fetchPredictions(latestEvent.id);
        }
      }
    } else if (events.length > 0 && !currentEventId) {
      // Default to latest event if no URL param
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
      // Clear current data
      clearEventData();
      
      // Set new event
      setCurrentEventId(eventId);
      setCurrentEventName(event.name);
      
      // Update URL
      setSearchParams({ event: eventId });
      
      // Fetch new data
      await fetchFights(eventId);
      await fetchPredictions(eventId);
    }
  }, [events, setCurrentEventId, setCurrentEventName, setSearchParams, clearEventData, fetchFights, fetchPredictions]);

  // Run arena with current event
  const handleRunArena = useCallback(async () => {
    if (currentEventId) {
      // Use a default model and prompt ID for now
      await runArena(currentEventId, "gpt4", "latest-prompt");
    }
  }, [currentEventId, runArena]);

  const canRun = currentEventId && !isRunning;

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
            <label className="text-xs font-medium text-muted-foreground">Event ID</label>
            <Input
              value={currentEventId || ""}
              readOnly
              className="arena-input font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Status</label>
            <Input
              value={currentEventId ? "Ready" : "Select Event"}
              readOnly
              className="arena-input text-xs"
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