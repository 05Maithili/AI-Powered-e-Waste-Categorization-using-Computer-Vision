import { Slider } from "@/components/ui/slider";
import { Gauge, Weight, Skull, Thermometer } from "lucide-react";

interface SensorData {
  metalContent: number;
  weight: number;
  toxicityLevel: number;
  temperature: number;
}

interface SensorInputsProps {
  data: SensorData;
  onChange: (data: SensorData) => void;
}

const sensors = [
  {
    key: "metalContent" as const,
    label: "Metal Content",
    icon: Gauge,
    unit: "%",
    min: 0,
    max: 100,
    color: "text-info",
  },
  {
    key: "weight" as const,
    label: "Weight",
    icon: Weight,
    unit: "kg",
    min: 0,
    max: 50,
    color: "text-primary",
  },
  {
    key: "toxicityLevel" as const,
    label: "Toxicity Level",
    icon: Skull,
    unit: "ppm",
    min: 0,
    max: 1000,
    color: "text-hazardous",
  },
  {
    key: "temperature" as const,
    label: "Temperature",
    icon: Thermometer,
    unit: "°C",
    min: 0,
    max: 200,
    color: "text-warning",
  },
];

export function SensorInputs({ data, onChange }: SensorInputsProps) {
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Gauge className="h-4 w-4 text-primary" />
        Sensor Data (Simulated)
      </label>

      <div className="space-y-5 rounded-xl border border-border bg-surface p-5">
        {sensors.map((sensor) => {
          const Icon = sensor.icon;
          const value = data[sensor.key];
          const percentage = ((value - sensor.min) / (sensor.max - sensor.min)) * 100;

          return (
            <div key={sensor.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${sensor.color}`} />
                  <span className="text-sm text-muted-foreground">{sensor.label}</span>
                </div>
                <span className="font-mono text-sm font-semibold text-foreground">
                  {value.toFixed(sensor.key === "weight" ? 1 : 0)}
                  <span className="ml-0.5 text-xs text-muted-foreground">{sensor.unit}</span>
                </span>
              </div>
              <div className="relative">
                <Slider
                  value={[value]}
                  min={sensor.min}
                  max={sensor.max}
                  step={sensor.key === "weight" ? 0.1 : 1}
                  onValueChange={([v]) => onChange({ ...data, [sensor.key]: v })}
                />
                <div
                  className="pointer-events-none absolute -bottom-1 h-0.5 rounded-full bg-primary/20"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type { SensorData };
