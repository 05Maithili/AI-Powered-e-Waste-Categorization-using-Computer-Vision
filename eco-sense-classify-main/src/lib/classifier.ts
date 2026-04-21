import type { SensorData } from "@/components/SensorInputs";
import type { ClassificationData } from "@/components/ClassificationResult";

// Simulated AI classification using sensor fusion logic
// In production, this would call a real ML model endpoint
export function classifyEWaste(
  imageDescription: string | null,
  sensors: SensorData
): ClassificationData {
  const { metalContent, weight, toxicityLevel, temperature } = sensors;

  // Sensor fusion scoring
  let scores = {
    Battery: 0,
    PCB: 0,
    Plastic: 0,
    "Metal Scrap": 0,
    "Mixed Waste": 0,
  };

  // Toxicity-based scoring
  if (toxicityLevel > 500) scores.Battery += 40;
  else if (toxicityLevel > 200) scores.Battery += 20;
  if (toxicityLevel > 300) scores.PCB += 15;

  // Metal content scoring
  if (metalContent > 70) scores["Metal Scrap"] += 45;
  else if (metalContent > 40) scores.PCB += 35;
  else if (metalContent < 20) scores.Plastic += 40;

  // Weight scoring
  if (weight > 10) scores["Metal Scrap"] += 15;
  if (weight < 1) scores.Battery += 10;
  if (weight < 0.5) scores.Plastic += 10;

  // Temperature scoring
  if (temperature > 80) scores.Battery += 15;
  if (temperature > 50) scores["Metal Scrap"] += 10;

  // Mixed waste gets baseline
  scores["Mixed Waste"] += 10;

  // Image description keywords
  if (imageDescription) {
    const desc = imageDescription.toLowerCase();
    if (desc.includes("battery") || desc.includes("cell")) scores.Battery += 30;
    if (desc.includes("circuit") || desc.includes("board") || desc.includes("pcb")) scores.PCB += 30;
    if (desc.includes("plastic") || desc.includes("casing")) scores.Plastic += 30;
    if (desc.includes("metal") || desc.includes("wire") || desc.includes("copper")) scores["Metal Scrap"] += 30;
  }

  // Find top category
  const entries = Object.entries(scores) as [string, number][];
  entries.sort((a, b) => b[1] - a[1]);
  const [category, topScore] = entries[0];
  const totalScore = entries.reduce((sum, [, s]) => sum + s, 0);
  const confidence = Math.min(98, Math.max(45, (topScore / Math.max(totalScore, 1)) * 100 + Math.random() * 10));

  const recyclingInfo: Record<string, { method: string; details: string; hazard: "low" | "medium" | "high"; tips: string[] }> = {
    Battery: {
      method: "Specialized battery recycling at certified hazardous waste facilities. Lithium-ion batteries require separate processing from lead-acid types.",
      details: "Contains heavy metals (lead, cadmium, mercury) and corrosive electrolytes. Lithium batteries pose fire risk if damaged.",
      hazard: "high",
      tips: [
        "Never puncture or crush batteries",
        "Store in non-conductive containers",
        "Tape terminals before disposal",
        "Keep away from flammable materials",
        "Take to certified e-waste recycling center",
      ],
    },
    PCB: {
      method: "Precious metal recovery through smelting and chemical extraction. Gold, silver, copper, and palladium can be reclaimed from circuit boards.",
      details: "Printed Circuit Boards contain valuable metals but also lead solder and potentially brominated flame retardants. Professional dismantling required.",
      hazard: "medium",
      tips: [
        "Handle with gloves to avoid solder contact",
        "Don't burn PCBs — releases toxic fumes",
        "Remove batteries before recycling",
        "Separate from plastic casings",
        "Sell to specialized e-waste recyclers for best value",
      ],
    },
    Plastic: {
      method: "Sort by resin type (ABS, polycarbonate, etc.), shred, wash, and pelletize for reuse in new products.",
      details: "Electronic plastics often contain flame retardants. Must be processed separately from regular consumer plastics.",
      hazard: "low",
      tips: [
        "Remove all electronic components first",
        "Check for recycling symbols (resin codes)",
        "Clean thoroughly before recycling",
        "Keep separate from food-grade plastics",
        "Consider upcycling for 3D printing filament",
      ],
    },
    "Metal Scrap": {
      method: "Shredding, magnetic separation (ferrous/non-ferrous), and smelting. Aluminum, copper, and steel are highly recyclable.",
      details: "Metal components from electronics have high recycling value. Copper wiring, aluminum heatsinks, and steel frames are easily reclaimed.",
      hazard: "low",
      tips: [
        "Separate ferrous from non-ferrous metals",
        "Remove plastic coatings when possible",
        "Copper wiring has high scrap value",
        "Use magnet test for steel identification",
        "Sell in bulk to metal recyclers",
      ],
    },
    "Mixed Waste": {
      method: "Manual sorting at material recovery facilities. Components separated into recyclable streams (metal, plastic, glass) and hazardous waste.",
      details: "Mixed electronic waste requires careful dismantling. Multiple material types present make automated sorting difficult.",
      hazard: "medium",
      tips: [
        "Disassemble into component materials when safe",
        "Identify and remove hazardous parts first",
        "Take to designated e-waste collection points",
        "Don't dispose in regular trash",
        "Document components for recycler reference",
      ],
    },
  };

  const info = recyclingInfo[category] || recyclingInfo["Mixed Waste"];

  return {
    category,
    confidence,
    recyclingMethod: info.method,
    hazardLevel: info.hazard,
    details: info.details,
    tips: info.tips,
  };
}
