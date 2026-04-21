import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Loader2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { ImageUpload } from "@/components/ImageUpload";
import { ClassificationResult, type ClassificationData } from "@/components/ClassificationResult";
import { HistoryPanel } from "@/components/HistoryPanel";
import { classifyEWaste } from "@/lib/classifier";
import { addToHistory, getHistory, type HistoryEntry } from "@/lib/history";

export const Route = createFileRoute("/classify")({
  component: ClassifyPage,
  head: () => ({
    meta: [
      { title: "Classify E-Waste — E-Waste Smart Classifier" },
      { name: "description", content: "Upload an image and enter sensor data to classify electronic waste and get recycling suggestions." },
    ],
  }),
});

function ClassifyPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<ClassificationData | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleClassify = async () => {
    if (!imageFile) {
      alert("Please upload an image first for the vision-based AI classification.");
      return;
    }

    setIsClassifying(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const response = await fetch("http://localhost:5000/classify", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || "Backend response not OK");
      }
      
      const classification = await response.json();
      setResult(classification);
      
      const entry = addToHistory({
        imageName: imageFile.name,
        result: classification,
      });
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    } catch (error) {
      console.error("Failed to fetch from backend, falling back to local simulation", error);
      
      // Artificial delay for better UX
      await new Promise((r) => setTimeout(r, 1000));
      
      const classification = classifyEWaste(
        imageFile ? imageFile.name : null,
        { metalContent: 30, weight: 2.5, toxicityLevel: 150, temperature: 25 }
      );
      setResult(classification);

      const entry = addToHistory({
        imageName: imageFile?.name ?? null,
        result: classification,
      });
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    } finally {
      setIsClassifying(false);
    }
  };

  const handleClear = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-7xl px-6 pb-20 pt-24">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Classify <span className="text-primary">E-Waste</span>
            </h1>
            <p className="mt-2 text-muted-foreground">
              Upload an image for AI-powered classification
            </p>
          </div>
          <Button
            variant={showHistory ? "secondary" : "outline"}
            size="sm"
            className="gap-2"
            onClick={() => setShowHistory(!showHistory)}
          >
            <Clock className="h-4 w-4" />
            History
            {history.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                {history.length}
              </span>
            )}
          </Button>
        </div>

        <div className={`grid gap-8 ${showHistory ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
          {/* Input Panel */}
          <div className="space-y-6">
            <ImageUpload
              onImageSelect={(file, preview) => {
                setImageFile(file);
                setImagePreview(preview);
                setResult(null);
              }}
              preview={imagePreview}
              onClear={handleClear}
            />

            <Button
              variant="hero"
              size="lg"
              className="w-full gap-2"
              onClick={handleClassify}
              disabled={isClassifying}
            >
              {isClassifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Image...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  Classify E-Waste
                </>
              )}
            </Button>
          </div>

          {/* Results Panel */}
          <div>
            <AnimatePresence mode="wait">
              {isClassifying && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-80 flex-col items-center justify-center rounded-xl border border-border bg-card"
                >
                  <div className="relative h-20 w-20">
                    <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
                    <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
                    <div className="absolute inset-3 animate-spin rounded-full border-2 border-transparent border-b-recyclable" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
                    <div className="scan-line absolute left-1/2 top-0 h-full w-px animate-pulse" />
                  </div>
                  <p className="mt-6 text-sm font-medium text-muted-foreground">
                    Processing image...
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground/60">
                    CNN Feature Extraction → Classification
                  </p>
                </motion.div>
              )}

              {!isClassifying && result && (
                <motion.div key="result">
                  <ClassificationResult result={result} />
                </motion.div>
              )}

              {!isClassifying && !result && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex h-80 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/50"
                >
                  <Zap className="h-10 w-10 text-muted-foreground/30" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Results will appear here after classification
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* History Panel */}
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-3"
            >
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Clock className="h-4 w-4 text-primary" />
                Scan History
              </h3>
              <HistoryPanel entries={history} onClear={() => setHistory([])} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
