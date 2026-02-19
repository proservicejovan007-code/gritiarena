import { useState } from "react";
import { Upload, Trash2, FileText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useArenaStore } from "@/stores/arenaStore";
import { MOCK_MEMORY, MOCK_LOGS } from "@/data/mock";

const Admin = () => {
  const { models, toggleModelActive, updateMemoryLimit } = useArenaStore();
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin</h1>
        <p className="text-sm text-muted-foreground mt-1">Control center — imports, models, memory, logs.</p>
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

        {/* Model Configuration */}
        <div className="arena-card space-y-4">
          <h2 className="arena-section-title">Model Configuration</h2>
          {/**
           * BACKEND INTEGRATION POINT
           * Endpoint: PUT /api/admin/models/:id
           * Expected payload: { active: boolean, memoryLimit: number }
           * Expected response: { model: AIModel }
           */}
          <div className="space-y-3">
            {models.map((model) => (
              <div key={model.id} className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50">
                <Switch checked={model.active} onCheckedChange={() => toggleModelActive(model.id)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">{model.name}</span>
                    <span className="arena-badge-muted text-[10px]">{model.version}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] text-muted-foreground uppercase">Mem</label>
                  <Input
                    type="number"
                    value={model.memoryLimit}
                    onChange={(e) => updateMemoryLimit(model.id, Number(e.target.value))}
                    className="arena-input w-16 h-8 text-xs font-mono text-center"
                  />
                </div>
              </div>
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
                <details key={mem.id} className={`group p-3 rounded-xl text-xs ${
                  mem.decayed ? "bg-secondary/30 opacity-60" : "bg-secondary/50"
                }`}>
                  <summary className="flex items-center gap-2 cursor-pointer">
                    <ChevronRight className="w-3 h-3 text-muted-foreground transition-transform group-open:rotate-90" />
                    <span className="arena-badge-primary text-[9px]">{mem.modelId}</span>
                    <span className="font-mono text-muted-foreground text-[10px]">
                      {new Date(mem.timestamp).toLocaleString()}
                    </span>
                    {mem.decayed && <span className="arena-badge-muted text-[9px]">Decayed</span>}
                    <span className="flex-1 truncate text-muted-foreground ml-1">{mem.content}</span>
                  </summary>
                  <div className="mt-2 ml-5 space-y-1.5 text-muted-foreground">
                    <p><strong className="text-foreground text-[10px] uppercase tracking-wider">Insight:</strong> {mem.content}</p>
                    <p><strong className="text-foreground text-[10px] uppercase tracking-wider">Reflection:</strong> {mem.reflectionText}</p>
                    <p><strong className="text-foreground text-[10px] uppercase tracking-wider">Adjustment:</strong> {mem.adjustmentNotes}</p>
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
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Batch ID</th>
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Event</th>
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Timestamp</th>
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Models</th>
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_LOGS.map((log) => (
                  <tr key={log.batchId} className="border-b border-border last:border-0">
                    <td className="px-3 py-2.5 font-mono whitespace-nowrap">{log.batchId}</td>
                    <td className="px-3 py-2.5 truncate max-w-[140px]">{log.event}</td>
                    <td className="px-3 py-2.5 font-mono text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1 flex-wrap">
                        {log.modelsRun.map((m) => (
                          <span key={m} className="arena-badge-muted text-[9px]">{m}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={
                        log.status === "success" ? "arena-badge-success text-[9px]" :
                        log.status === "failed" ? "arena-badge-danger text-[9px]" :
                        "arena-badge-primary text-[9px]"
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
