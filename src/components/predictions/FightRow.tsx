import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Fight, Fighter } from "@/types";

interface FightRowProps {
  fight: Fight;
  index: number;
  fighters: Fighter[];
  onUpdate: (id: string, field: "fighterA" | "fighterB", value: string) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}

/**
 * BACKEND INTEGRATION POINT
 * Fighter dropdown data comes from fighter_profiles table.
 * Endpoint: GET /api/fighters (lightweight — id + name + division only)
 * Expected response: { fighters: Pick<Fighter, 'id' | 'name' | 'division'>[] }
 */
export function FightRow({ fight, index, fighters, onUpdate, onRemove, canRemove }: FightRowProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
      <span className="text-xs font-mono text-muted-foreground w-8 text-center shrink-0">
        #{index + 1}
      </span>

      <Select value={fight.fighterA || undefined} onValueChange={(v) => onUpdate(fight.id, "fighterA", v)}>
        <SelectTrigger className="arena-input flex-1 text-sm min-w-0">
          <SelectValue placeholder="Fighter A" />
        </SelectTrigger>
        <SelectContent className="max-h-60">
          {fighters.map((f) => (
            <SelectItem key={f.id} value={f.name}>
              <span className="truncate">{f.name}</span>
              <span className="ml-2 text-muted-foreground text-[10px]">{f.division}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider shrink-0">vs</span>

      <Select value={fight.fighterB || undefined} onValueChange={(v) => onUpdate(fight.id, "fighterB", v)}>
        <SelectTrigger className="arena-input flex-1 text-sm min-w-0">
          <SelectValue placeholder="Fighter B" />
        </SelectTrigger>
        <SelectContent className="max-h-60">
          {fighters.map((f) => (
            <SelectItem key={f.id} value={f.name}>
              <span className="truncate">{f.name}</span>
              <span className="ml-2 text-muted-foreground text-[10px]">{f.division}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 h-8 w-8 text-muted-foreground hover:text-destructive"
        onClick={() => onRemove(fight.id)}
        disabled={!canRemove}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}
