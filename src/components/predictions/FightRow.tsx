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

export function FightRow({ fight, index, fighters, onUpdate, onRemove, canRemove }: FightRowProps) {
  // TODO: Populate from imported fighter_profiles table
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
      <span className="text-xs font-mono text-muted-foreground w-8 text-center shrink-0">
        #{index + 1}
      </span>

      <Select value={fight.fighterA} onValueChange={(v) => onUpdate(fight.id, "fighterA", v)}>
        <SelectTrigger className="arena-input flex-1 text-sm">
          <SelectValue placeholder="Fighter A" />
        </SelectTrigger>
        <SelectContent>
          {fighters.map((f) => (
            <SelectItem key={f.id} value={f.name}>{f.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">vs</span>

      <Select value={fight.fighterB} onValueChange={(v) => onUpdate(fight.id, "fighterB", v)}>
        <SelectTrigger className="arena-input flex-1 text-sm">
          <SelectValue placeholder="Fighter B" />
        </SelectTrigger>
        <SelectContent>
          {fighters.map((f) => (
            <SelectItem key={f.id} value={f.name}>{f.name}</SelectItem>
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
