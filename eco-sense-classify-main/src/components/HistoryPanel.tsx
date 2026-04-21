import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Trash2, ChevronDown, ChevronUp, AlertTriangle, Zap, Package, Shield, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HistoryEntry } from "@/lib/history";
import { clearHistory } from "@/lib/history";

const categoryIcons: Record<string, typeof AlertTriangle> = {
  Battery: AlertTriangle,
  PCB: Zap,
  Plastic: Package,
  "Metal Scrap": Shield,
  "Mixed Waste": Trash,
};

const categoryColors: Record<string, string> = {
  Battery: "text-hazardous",
  PCB: "text-recyclable",
  Plastic: "text-info",
  "Metal Scrap": "text-warning",
  "Mixed Waste": "text-muted-foreground",
};

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onClear: () => void;
}

export function HistoryPanel({ entries, onClear }: HistoryPanelProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/50 py-12">
        <Clock className="h-8 w-8 text-muted-foreground/30" />
        <p className="mt-3 text-sm text-muted-foreground">No classification history yet</p>
      </div>
    );
  }

  const handleClear = () => {
    clearHistory();
    onClear();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {entries.length} scan{entries.length !== 1 ? "s" : ""}
        </span>
        <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs text-destructive hover:text-destructive" onClick={handleClear}>
          <Trash2 className="h-3 w-3" />
          Clear All
        </Button>
      </div>

      <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {entries.map((entry) => {
            const Icon = categoryIcons[entry.result.category] || Trash;
            const color = categoryColors[entry.result.category] || "text-muted-foreground";
            const isExpanded = expanded === entry.id;
            const date = new Date(entry.timestamp);

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden rounded-lg border border-border bg-card"
              >
                <button
                  onClick={() => setExpanded(isExpanded ? null : entry.id)}
                  className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-accent/50"
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted ${color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${color}`}>{entry.result.category}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {entry.result.confidence.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      {entry.imageName && ` · ${entry.imageName}`}
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-border bg-surface/50 px-3 py-3 space-y-2"
                    >
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Metal:</span>{" "}
                          <span className="font-mono text-foreground">{entry.sensorData.metalContent}%</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Weight:</span>{" "}
                          <span className="font-mono text-foreground">{entry.sensorData.weight.toFixed(1)} kg</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Toxicity:</span>{" "}
                          <span className="font-mono text-foreground">{entry.sensorData.toxicityLevel} ppm</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Temp:</span>{" "}
                          <span className="font-mono text-foreground">{entry.sensorData.temperature}°C</span>
                        </div>
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Hazard:</span>{" "}
                        <span className={`font-semibold uppercase ${
                          entry.result.hazardLevel === "high" ? "text-hazardous" :
                          entry.result.hazardLevel === "medium" ? "text-warning" : "text-recyclable"
                        }`}>
                          {entry.result.hazardLevel}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {entry.result.recyclingMethod.slice(0, 120)}…
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
