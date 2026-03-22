import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Upload, Trash2, FileText, ChevronRight, Cpu, Brain, Activity, BarChart3, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useArenaStore } from "@/stores/arenaStore";
import { api } from "@/services/api";
import { MOCK_MEMORY, MOCK_LOGS } from "@/data/mock";

interface FightResult {
  fightId: string;
  fighterAName: string;
  fighterBName: string;
  winner: string;
  method: string;
}

const Admin = () => {
  const { models, toggleModelActive, updateMemoryLimit, fetchModels, events, fetchEvents } = useArenaStore();
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  // Result entry state
  const [selectedResultEventId, setSelectedResultEventId] = useState<string>("");
  const [eventFights, setEventFights] = useState<any[]>([]);
  const [fightResults, setFightResults] = useState<Record<string, FightResult>>({});
  const [submittingResults, setSubmittingResults] = useState(false);
  const [resultSuccess, setResultSuccess] = useState<string | null>(null);
  const [loadingFights, setLoadingFights] = useState(false);

  // Fetch models + events on mount
  useEffect(() => {
    fetchModels();
    fetchEvents();
  }, [fetchModels, fetchEvents]);

  // Load fights when event is selected
  useEffect(() => {
    if (!selectedResultEventId) {
      setEventFights([]);
      setFightResults({});
      return;
    }
    setLoadingFights(true);
    api.arena.getFightsByEvent(selectedResultEventId)
      .then((fights) => {
        setEventFights(fights);
        // Pre-populate results map
        const initial: Record<string, FightResult> = {};
        fights.forEach((f: any) => {
          initial[f.id] = {
            fightId: f.id,
            fighterAName: f.fighterA?.name ?? f.fighterAId,
            fighterBName: f.fighterB?.name ?? f.fighterBId,
            winner: f.actualWinner ?? "",
            method: f.actualMethod ?? "",
          };
        });
        setFightResults(initial);
      })
      .catch(console.error)
      .finally(() => setLoadingFights(false));
  }, [selectedResultEventId]);

  const handleSubmitResult = async (fightId: string) => {
    const result = fightResults[fightId];
    if (!result?.winner) return;
    setSubmittingResults(true);
    try {
      await api.admin.submitFightResult(fightId, {
        actualWinner: result.winner,
        actualMethod: result.method,
      });
      setResultSuccess(fightId);
      setTimeout(() => setResultSuccess(null), 3000);
    } catch (err) {
      console.error("Failed to submit result:", err);
    } finally {
      setSubmittingResults(false);
    }
  };

  // Aggregate stats
  const activeModels = models.filter((m: any) => m.isActive ?? (m as any).active).length;
  const totalMemoryEntries = MOCK_MEMORY.filter((m) => !m.decayed).length;
  const totalLogs = MOCK_LOGS.length;
  const successRate = Math.round(
    (MOCK_LOGS.filter((l) => l.status === "success").length / totalLogs) * 100
  );

  // Memory count per model
  const memoryPerModel = (modelId: string) =>
    MOCK_MEMORY.filter((m) => m.modelId === modelId && !m.decayed).length;


  return (
    <div className="space-y-6">
      <div>
        <h1 className="arena-page-title">Admin</h1>
        <p className="arena-page-subtitle">Control center — imports, models, memory, logs.</p>
      </div>

      {/* System Overview Header */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 stagger-children">
        <div className="arena-card-glow text-center py-4">
          <Cpu className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold font-mono">{activeModels}/{models.length}</p>
          <p className="arena-label mt-1">Models Active</p>
        </div>
        <div className="arena-card text-center py-4">
          <Brain className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold font-mono">{totalMemoryEntries}</p>
          <p className="arena-label mt-1">Active Memories</p>
        </div>
        <div className="arena-card text-center py-4">
          <Activity className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold font-mono">{totalLogs}</p>
          <p className="arena-label mt-1">Batch Runs</p>
        </div>
        <div className="arena-card text-center py-4">
          <BarChart3 className="w-5 h-5 text-arena-success mx-auto mb-2" />
          <p className="text-2xl font-bold font-mono text-arena-success">{successRate}%</p>
          <p className="arena-label mt-1">Success Rate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Excel Import */}
        <div className="arena-card space-y-4">
          <h2 className="arena-section-title">Excel Import</h2>
          {/**
           * BACKEND INTEGRATION POINT
           * Endpoint: POST /api/admin/import
           * Expected payload: FormData with file field "excel"
           * Expected response: { fighters_imported: number, timestamp: string }
           */}
          <div
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
              dragOver ? "border-primary bg-primary/5" : "border-border"
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files[0];
              if (file) setUploadedFile(file.name);
            }}
          >
            <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">Drag & drop Excel file here</p>
            {uploadedFile && (
              <div className="mt-3 flex items-center justify-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-primary" />
                <span className="font-mono text-xs truncate max-w-[200px]">{uploadedFile}</span>
              </div>
            )}
          </div>
          <Button className="w-full" disabled={!uploadedFile}>Upload & Process</Button>
        </div>

        {/* ── Result Entry ───────────────────────────────────────────────── */}
        <div className="arena-card space-y-4">
          <h2 className="arena-section-title">Enter Fight Results</h2>
          <p className="text-xs text-muted-foreground">
            Select an event, pick the winner for each fight, and save. Accuracy &amp; ROI calculate automatically.
          </p>

          {/* Event picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Event</label>
            <select
              value={selectedResultEventId}
              onChange={(e) => setSelectedResultEventId(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select event…</option>
              {events.map((evt: any) => (
                <option key={evt.id} value={evt.id}>{evt.name}</option>
              ))}
            </select>
          </div>

          {/* Fight result rows */}
          {loadingFights && (
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" /> Loading fights…
            </div>
          )}
          {!loadingFights && eventFights.length > 0 && (
            <div className="space-y-2">
              {eventFights.map((fight: any) => {
                const result = fightResults[fight.id];
                const saved = resultSuccess === fight.id;
                const aName = result?.fighterAName ?? "Fighter A";
                const bName = result?.fighterBName ?? "Fighter B";
                return (
                  <div key={fight.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-secondary/30">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{aName} vs {bName}</p>
                    </div>
                    <select
                      value={result?.winner ?? ""}
                      onChange={(e) =>
                        setFightResults((prev) => ({
                          ...prev,
                          [fight.id]: { ...prev[fight.id], winner: e.target.value },
                        }))
                      }
                      className="h-7 px-2 text-xs rounded border border-input bg-background text-foreground focus:outline-none shrink-0"
                    >
                      <option value="">Pick winner…</option>
                      <option value={aName}>{aName}</option>
                      <option value={bName}>{bName}</option>
                    </select>
                    <Button
                      size="sm"
                      className="h-7 text-xs px-3 shrink-0"
                      disabled={!result?.winner || submittingResults || saved}
                      onClick={() => handleSubmitResult(fight.id)}
                    >
                      {saved ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-arena-success" />
                      ) : submittingResults ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Save"
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
          {!loadingFights && selectedResultEventId && eventFights.length === 0 && (
            <p className="text-xs text-muted-foreground">No fights found for this event.</p>
          )}
        </div>

        {/* Model Configuration — Card-based */}
        <div className="arena-card space-y-4">
          <h2 className="arena-section-title">Model Configuration</h2>
          {/**
           * BACKEND INTEGRATION POINT
           * Endpoint: PUT /api/admin/models/:id
           * Expected payload: { active: boolean, memoryLimit: number }
           * Expected response: { model: AIModel }
           */}
          <div className="space-y-3">
            {models.map((model, i) => (
              <motion.div
                key={model.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
                className={`p-4 rounded-xl border transition-all duration-300 ${model.active
                    ? "bg-secondary/50 border-primary/15"
                    : "bg-secondary/20 border-border opacity-60"
                  }`}
              >
                <div className="flex items-center gap-3">
                  {/* Status dot */}
                  <div className={model.active ? "arena-status-idle" : "arena-status-error"} />

                  {/* Model info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm truncate">{model.name}</span>
                      <span className="arena-badge-muted text-[9px]">{model.version}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                      <span>{memoryPerModel(model.id)} memories</span>
                      <span>•</span>
                      <span>{model.active ? "Active" : "Inactive"}</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <label className="text-[9px] text-muted-foreground uppercase">Mem</label>
                      <Input
                        type="number"
                        value={model.memoryLimit}
                        onChange={(e) => updateMemoryLimit(model.id, Number(e.target.value))}
                        className="arena-input w-14 h-7 text-xs font-mono text-center"
                      />
                    </div>
                    <Switch checked={model.active} onCheckedChange={() => toggleModelActive(model.id)} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Memory Overview */}
        <div className="arena-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="arena-section-title mb-0">Memory Overview</h2>
            <Button variant="outline" size="sm" className="text-xs gap-1.5" disabled>
              <Trash2 className="w-3 h-3" /> Decay Old Memory
            </Button>
          </div>
          {/**
           * BACKEND INTEGRATION POINT
           * Endpoint: GET /api/admin/memory
           * Expected response: { entries: MemoryEntry[] }
           *
           * Endpoint: POST /api/admin/memory/decay
           * Expected payload: { olderThan: string (ISO date) }
           * Expected response: { decayedCount: number }
           */}
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-2 pr-2">
              {MOCK_MEMORY.map((mem) => (
                <details key={mem.id} className={`group p-3 rounded-xl text-xs ${mem.decayed ? "bg-secondary/20 opacity-50" : "bg-secondary/40"
                  }`}>
                  <summary className="flex items-center gap-2 cursor-pointer">
                    <ChevronRight className="w-3 h-3 text-muted-foreground transition-transform group-open:rotate-90" />
                    <span className="arena-badge-primary text-[8px]">{mem.modelId}</span>
                    <span className="font-mono text-muted-foreground text-[10px]">
                      {new Date(mem.timestamp).toLocaleString()}
                    </span>
                    {mem.decayed && <span className="arena-badge-muted text-[8px]">Decayed</span>}
                    <span className="flex-1 truncate text-muted-foreground ml-1">{mem.content}</span>
                  </summary>
                  <div className="mt-3 ml-5 space-y-2 text-muted-foreground">
                    <div className="p-2.5 rounded-lg bg-background/50">
                      <p className="arena-label mb-1">Insight</p>
                      <p className="text-xs leading-relaxed">{mem.content}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-background/50">
                      <p className="arena-label mb-1">Reflection</p>
                      <p className="text-xs leading-relaxed">{mem.reflectionText}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-background/50">
                      <p className="arena-label mb-1">Adjustment</p>
                      <p className="text-xs leading-relaxed">{mem.adjustmentNotes}</p>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Execution Logs */}
        <div className="arena-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="arena-section-title mb-0">Execution Logs</h2>
            <span className="arena-badge-muted text-[9px]">{MOCK_LOGS.length} entries</span>
          </div>
          {/**
           * BACKEND INTEGRATION POINT
           * Endpoint: GET /api/admin/logs
           * Expected payload: { limit?: number, offset?: number }
           * Expected response: { logs: BatchLog[], total: number }
           */}
          <ScrollArea className="max-h-[400px]">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-card z-10">
                <tr className="border-b border-border text-left">
                  <th className="px-3 py-2 arena-label">Batch</th>
                  <th className="px-3 py-2 arena-label">Event</th>
                  <th className="px-3 py-2 arena-label">Date</th>
                  <th className="px-3 py-2 arena-label">Models</th>
                  <th className="px-3 py-2 arena-label">Status</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_LOGS.map((log) => (
                  <tr
                    key={log.batchId}
                    className={`border-b border-border/50 last:border-0 transition-colors ${log.status === "failed" ? "bg-[hsl(var(--arena-danger)/0.03)]" : ""
                      }`}
                  >
                    <td className="px-3 py-2.5 font-mono whitespace-nowrap">{log.batchId}</td>
                    <td className="px-3 py-2.5 truncate max-w-[120px]">{log.event}</td>
                    <td className="px-3 py-2.5 font-mono text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1 flex-wrap">
                        {log.modelsRun.map((m) => (
                          <span key={m} className="arena-badge-muted text-[8px]">{m}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={
                        log.status === "success" ? "arena-badge-success text-[8px]" :
                          log.status === "failed" ? "arena-badge-danger text-[8px]" :
                            "arena-badge-warning text-[8px]"
                      }>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};

export default Admin;