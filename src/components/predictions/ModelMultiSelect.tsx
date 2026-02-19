import { DEFAULT_MODELS } from "@/config/constants";

interface ModelMultiSelectProps {
  selected: string[];
  onToggle: (id: string) => void;
}

export function ModelMultiSelect({ selected, onToggle }: ModelMultiSelectProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {DEFAULT_MODELS.map((model) => {
        const isSelected = selected.includes(model.id);
        return (
          <button
            key={model.id}
            onClick={() => onToggle(model.id)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              isSelected
                ? "bg-primary/15 border-primary/30 text-primary"
                : "bg-secondary border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {model.name}
          </button>
        );
      })}
    </div>
  );
}
