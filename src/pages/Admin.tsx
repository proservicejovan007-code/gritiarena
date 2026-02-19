import { useState } from "react";
import { motion } from "framer-motion";
import { Upload, ToggleLeft, ToggleRight, Trash2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_MODELS } from "@/config/constants";
import { MOCK_MEMORY, MOCK_LOGS } from "@/data/mock";
import type { AIModel } from "@/types";

const Admin = () => {
  const [models, setModels] = useState<AIModel[]>(
    DEFAULT_MODELS.map((m) => ({ ...m }))
  );
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const toggleModel = (id: string) => {
    setModels((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
  };

  const updateMemoryLimit = (id: string, limit: number) => {
    setModels((prev) =>
      prev.map((m) => (m.id === id ? { ...m, memoryLimit: limit } : m))
    );
  };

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
          {/* TODO: Send file to backend ingestion endpoint */}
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
            <p className="text-sm text-muted-foreground">
              Drag & drop Excel file here
            </p>
            {uploadedFile && (
              <div className="mt-3 flex items-center justify-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-primary" />
                <span className="font-mono text-xs">{uploadedFile}</span>
              </div>
            )}
          </div>
          <Button className="w-full" disabled={!uploadedFile}>
            Upload & Process
          </Button>
        </div>

        {/* Model Configuration */}
        <div className="arena-card space-y-4">
          <h2 className="arena-section-title">Model Configuration</h2>
          <div className="space-y-3">
            {models.map((model) => (
              <div
                key={model.id}
                className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50"
              >
                <Switch
                  checked={model.active}
                  onCheckedChange={() => toggleModel(model.id)}
                />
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
            <Button variant="outline" size="sm" className="text-xs" disabled>
              <Trash2 className="w-3 h-3 mr-1.5" /> Decay Old Memory
            </Button>
          </div>
          <div className="space-y-2">
            {MOCK_MEMORY.map((mem) => (
              <div
                key={mem.id}
                className={`p-3 rounded-xl text-xs ${
                  mem.decayed ? "bg-secondary/30 opacity-60" : "bg-secondary/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="arena-badge-primary text-[9px]">{mem.modelId}</span>
                  <span className="font-mono text-muted-foreground text-[10px]">
                    {new Date(mem.timestamp).toLocaleString()}
                  </span>
                  {mem.decayed && <span className="arena-badge-muted text-[9px]">Decayed</span>}
                </div>
                <p className="text-muted-foreground leading-relaxed">{mem.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Execution Logs */}
        <div className="arena-card space-y-4">
          <h2 className="arena-section-title">Execution Logs</h2>
          <div className="overflow-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Batch ID</th>
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Event</th>
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Models</th>
                  <th className="px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_LOGS.map((log) => (
                  <tr key={log.batchId} className="border-b border-border last:border-0">
                    <td className="px-3 py-2.5 font-mono">{log.batchId}</td>
                    <td className="px-3 py-2.5">{log.event}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1 flex-wrap">
                        {log.modelsRun.map((m) => (
                          <span key={m} className="arena-badge-muted text-[9px]">{m}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={
                          log.status === "success"
                            ? "arena-badge-success text-[9px]"
                            : log.status === "failed"
                            ? "arena-badge-danger text-[9px]"
                            : "arena-badge-primary text-[9px]"
                        }
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
