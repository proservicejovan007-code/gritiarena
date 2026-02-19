import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Loader2, Swords, Zap, AlertTriangle, TrendingUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MOCK_FIGHTERS } from "@/data/mock";
import { DEFAULT_MODELS } from "@/config/constants";
import type { Fight, ModelPrediction } from "@/types";
import { DatePickerField } from "@/components/predictions/DatePickerField";
import { ModelMultiSelect } from "@/components/predictions/ModelMultiSelect";
import { FightRow } from "@/components/predictions/FightRow";
import { ModelOutputCard } from "@/components/predictions/ModelOutputCard";
import { makeMockPrediction } from "@/lib/predictions";

const Predictions = () => {
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState<Date>();
  const [selectedModels, setSelectedModels] = useState<string[]>(["gpt4", "claude"]);
  const [fights, setFights] = useState<Fight[]>([{ id: "1", fighterA: "", fighterB: "" }]);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<ModelPrediction[]>([]);

  const addFight = () => {
    setFights((prev) => [...prev, { id: String(Date.now()), fighterA: "", fighterB: "" }]);
  };

  const removeFight = (id: string) => {
    setFights((prev) => prev.filter((f) => f.id !== id));
  };

  const updateFight = (id: string, field: "fighterA" | "fighterB", value: string) => {
    setFights((prev) => prev.map((f) => (f.id === id ? { ...f, [field]: value } : f)));
  };

  const runArena = useCallback(async () => {
    // TODO: Trigger backend batch execution endpoint
    // Must send: event metadata, fight list, selected models
    setIsRunning(true);
    setResults([]);
    await new Promise((r) => setTimeout(r, 2500));

    const fightPairs = fights.filter((f) => f.fighterA && f.fighterB).map((f) => ({ a: f.fighterA, b: f.fighterB }));
    const models = DEFAULT_MODELS.filter((m) => selectedModels.includes(m.id));
    const preds = models.map((m) => makeMockPrediction(m.id, m.name, fightPairs));

    setResults(preds);
    setIsRunning(false);
  }, [fights, selectedModels]);

  const runId = `run-${Date.now().toString(36)}`;
  const canRun = eventName && fights.some((f) => f.fighterA && f.fighterB) && selectedModels.length > 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Predictions</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure event, build fights, run the arena.</p>
      </div>

      {/* Event Header Panel */}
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
            <label className="text-xs font-medium text-muted-foreground">Models</label>
            <ModelMultiSelect selected={selectedModels} onToggle={(id) => {
              setSelectedModels((prev) =>
                prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
              );
            }} />
          </div>
        </div>
      </div>

      {/* Fight Builder */}
      <div className="arena-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="arena-section-title mb-0">Fight Card</h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={addFight} className="gap-1.5 text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Fight
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs" disabled>
              Load Full Card
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          {fights.map((fight, idx) => (
            <FightRow
              key={fight.id}
              fight={fight}
              index={idx}
              fighters={MOCK_FIGHTERS}
              onUpdate={updateFight}
              onRemove={removeFight}
              canRemove={fights.length > 1}
            />
          ))}
        </div>
      </div>

      {/* Run Button */}
      <motion.div whileTap={{ scale: 0.98 }}>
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
            <h2 className="arena-section-title">Arena Results</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {results.map((pred, i) => (
                <motion.div
                  key={pred.modelId}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.15 }}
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
