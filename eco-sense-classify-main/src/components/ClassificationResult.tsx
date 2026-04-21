import { motion } from "framer-motion";
import { AlertTriangle, Recycle, Shield, Zap, Package, Trash2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export interface ClassificationData {
  category: string;
  confidence: number;
  recyclingMethod: string;
  hazardLevel: "low" | "medium" | "high";
  details: string;
  tips: string[];
}

const categoryConfig: Record<string, {
  icon: typeof AlertTriangle;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}> = {
  Battery: {
    icon: AlertTriangle,
    colorClass: "text-hazardous",
    bgClass: "bg-hazardous/10",
    borderClass: "border-hazardous/30",
  },
  PCB: {
    icon: Zap,
    colorClass: "text-recyclable",
    bgClass: "bg-recyclable/10",
    borderClass: "border-recyclable/30",
  },
  Plastic: {
    icon: Package,
    colorClass: "text-info",
    bgClass: "bg-info/10",
    borderClass: "border-info/30",
  },
  "Metal Scrap": {
    icon: Shield,
    colorClass: "text-warning",
    bgClass: "bg-warning/10",
    borderClass: "border-warning/30",
  },
  "Mixed Waste": {
    icon: Trash2,
    colorClass: "text-muted-foreground",
    bgClass: "bg-muted/50",
    borderClass: "border-muted-foreground/30",
  },
};

interface ClassificationResultProps {
  result: ClassificationData;
}

export function ClassificationResult({ result }: ClassificationResultProps) {
  const config = categoryConfig[result.category] || categoryConfig["Mixed Waste"];
  const Icon = config.icon;

  const hazardColors = {
    low: "text-recyclable",
    medium: "text-warning",
    high: "text-hazardous",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-4"
    >
      {/* Main result card */}
      <div className={`rounded-xl border ${config.borderClass} ${config.bgClass} p-6`}>
        <div className="flex items-start gap-4">
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${config.bgClass}`}>
            <Icon className={`h-7 w-7 ${config.colorClass}`} />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Classification
              </p>
              <h3 className={`text-2xl font-bold ${config.colorClass}`}>
                {result.category}
              </h3>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Confidence</span>
                <span className="font-mono font-semibold text-foreground">
                  {result.confidence.toFixed(1)}%
                </span>
              </div>
              <Progress value={result.confidence} className="h-2" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Hazard Level:</span>
              <span className={`text-xs font-bold uppercase ${hazardColors[result.hazardLevel]}`}>
                {result.hazardLevel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recycling method */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Recycle className="h-4 w-4 text-recyclable" />
          <h4 className="text-sm font-semibold text-foreground">Recycling Method</h4>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{result.recyclingMethod}</p>
      </div>

      {/* Details */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <h4 className="text-sm font-semibold text-foreground">Details</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">{result.details}</p>
      </div>

      {/* Tips */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <h4 className="text-sm font-semibold text-foreground">Safety Tips</h4>
        <ul className="space-y-2">
          {result.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Hazard alert */}
      {result.hazardLevel === "high" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 rounded-xl border border-hazardous/30 bg-hazardous/10 p-4"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-hazardous" />
          <p className="text-sm font-medium text-hazardous">
            ⚠ Hazardous waste detected! Handle with proper protective equipment and dispose at certified facilities only.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
