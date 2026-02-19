import { useCallback } from "react";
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

const Predictions = () => {
  const {
    eventName, setEventName,
    eventDate, setEventDate,
    selectedModelIds, toggleModel,
    fights, addFight, removeFight, updateFight, loadFullCard,
    isRunning, setIsRunning,
    results, setResults,
    runId, generateRunId,
  } = useArenaStore();

  const runArena = useCallback(async () => {
    /**
     * BACKEND INTEGRATION POINT
     * Endpoint: POST /api/predictions/run
     * Expected payload: { eventName, eventDate, runId, fights, modelIds }
     * Expected response: { predictions: ModelPrediction[], batchId: string }
     */
    setIsRunning(true);
    setResults([]);
    generateRunId();
    await new Promise((r) => setTimeout(r, UI.LOADING_DELAY_MS));

    const fightPairs = fights
      .filter((f) => f.fighterA && f.fighterB)
      .map((f) => ({ a: f.fighterA, b: f.fighterB }));
    const models = DEFAULT_MODELS.filter((m) => selectedModelIds.includes(m.id));
    const preds = models.map((m) => makeMockPrediction(m.id, m.name, fightPairs));

    setResults(preds);
    setIsRunning(false);
  }, [fights, selectedModelIds, setIsRunning, setResults, generateRunId]);

  const canRun =
    eventName.trim().length > 0 &&
    fights.some((f) => f.fighterA && f.fighterB) &&
    selectedModelIds.length > 0;

  const fightCount = fights.filter((f) => f.fighterA && f.fighterB).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Predictions</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure event, build fights, run the arena.</p>
      </div>

      {/* Event Configuration */}
      <div className="arena-card space-y-4">
        <h2 className="arena-section-title">Event Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Event Name</label>
            <Input
              placeholder="UFC 315 — Main Event"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              className="arena-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Event Date</label>
            <DatePickerField date={eventDate} onSelect={setEventDate} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Run ID</label>
            <Input value={runId} readOnly className="arena-input font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Models ({selectedModelIds.length})</label>
            <ModelMultiSelect selected={selectedModelIds} onToggle={toggleModel} />
          </div>
        </div>
      </div>

      {/* Fight Builder */}
      <div className="arena-card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="arena-section-title mb-0">Fight Card</h2>
            {fightCount > 0 && (
              <span className="arena-badge-primary text-[10px]">{fightCount} fights</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={addFight} className="gap-1.5 text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Fight
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={loadFullCard}>
              <Download className="w-3.5 h-3.5" /> Load Full Card
            </Button>
          </div>
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
          {fights.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No fights added. Click "Add Fight" or "Load Full Card" to begin.
            </div>
          ) : (
            fights.map((fight, idx) => (
              <FightRow
                key={fight.id}
                fight={fight}
                index={idx}
                fighters={MOCK_FIGHTERS}
                onUpdate={updateFight}
                onRemove={removeFight}
                canRemove={fights.length > 1}
              />
            ))
          )}
        </div>
      </div>

      {/* Run Button */}
      <motion.div whileTap={canRun && !isRunning ? { scale: 0.98 } : undefined}>
        <Button
          size="lg"
          className="w-full h-14 text-base font-bold gap-3 rounded-2xl"
          disabled={!canRun || isRunning}
          onClick={runArena}
        >
          {isRunning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Running Arena...
            </>
          ) : (
            <>
              <Swords className="w-5 h-5" />
              Run AI Arena
            </>
          )}
        </Button>
      </motion.div>

      {/* Results */}
      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="arena-section-title mb-0">Arena Results</h2>
              <span className="arena-badge-primary text-[10px]">{results.length} models</span>
            </div>
            <div className={`grid gap-4 ${
              results.length === 1 ? "grid-cols-1" :
              results.length === 2 ? "grid-cols-1 lg:grid-cols-2" :
              "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
            }`}>
              {results.map((pred, i) => (
                <motion.div
                  key={pred.modelId}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.12 }}
                >
                  <ModelOutputCard prediction={pred} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Predictions;
