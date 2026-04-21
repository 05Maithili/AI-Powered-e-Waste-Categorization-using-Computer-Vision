import type { ClassificationData } from "@/components/ClassificationResult";
import type { SensorData } from "@/components/SensorInputs";

export interface HistoryEntry {
  id: string;
  timestamp: number;
  imageName: string | null;
  sensorData: SensorData;
  result: ClassificationData;
}

const STORAGE_KEY = "ewaste-history";

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToHistory(entry: Omit<HistoryEntry, "id" | "timestamp">): HistoryEntry {
  const full: HistoryEntry = {
    ...entry,
    id: typeof crypto !== "undefined" && crypto.randomUUID 
          ? crypto.randomUUID() 
          : Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    timestamp: Date.now(),
  };
  const history = [full, ...getHistory()].slice(0, 50);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return full;
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}
