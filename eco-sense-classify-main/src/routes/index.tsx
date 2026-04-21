import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Recycle, Zap, Shield, BarChart3, ArrowRight, Cpu, Eye, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import heroImage from "@/assets/hero-ewaste.jpg";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "E-Waste Smart Classifier — AI-Powered Electronic Waste Classification" },
      { name: "description", content: "Classify electronic waste using AI image processing and sensor fusion. Get recycling suggestions for batteries, PCBs, metals, plastics, and mixed waste." },
    ],
  }),
});

const features = [
  {
    icon: Eye,
    title: "Image Classification",
    desc: "Upload e-waste images for AI-powered visual recognition and categorization.",
  },
  {
    icon: Gauge,
    title: "Sensor Fusion",
    desc: "Combine image features with metal content, weight, and toxicity sensor data.",
  },
  {
    icon: Cpu,
    title: "Deep Learning",
    desc: "Powered by CNN architecture with transfer learning for accurate classification.",
  },
  {
    icon: Recycle,
    title: "Recycling Guidance",
    desc: "Get detailed recycling methods and safety tips for each waste category.",
  },
  {
    icon: Shield,
    title: "Hazard Detection",
    desc: "Automatic alerts for hazardous materials like batteries and toxic components.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Track classification metrics, confusion matrices, and accuracy scores.",
  },
];

const categories = [
  { name: "Battery", color: "bg-hazardous", label: "Hazardous" },
  { name: "PCB", color: "bg-recyclable", label: "Recyclable Metal" },
  { name: "Plastic", color: "bg-info", label: "Recyclable" },
  { name: "Metal Scrap", color: "bg-warning", label: "Recyclable" },
  { name: "Mixed Waste", color: "bg-muted-foreground", label: "Sort Required" },
];

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden pt-16">
        <div className="grid-pattern absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
              <Zap className="h-3 w-3" />
              AI-Powered Sensor Fusion
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-6xl lg:text-7xl">
              E-Waste{" "}
              <span className="text-glow text-primary">Smart</span>
              <br />
              Classifier
            </h1>
            <p className="mt-6 text-lg text-muted-foreground md:text-xl">
              Classify electronic waste using deep learning image processing combined with
              sensor data. Get proper recycling methods for every category.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link to="/classify">
                <Button variant="hero" size="lg" className="gap-2 text-base">
                  Start Classifying
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" size="lg" className="gap-2 text-base">
                  <BarChart3 className="h-4 w-4" />
                  View Dashboard
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Category pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-16 flex flex-wrap items-center justify-center gap-3"
          >
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2"
              >
                <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`} />
                <span className="text-sm font-medium text-foreground">{cat.name}</span>
                <span className="text-xs text-muted-foreground">— {cat.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
        {/* Hero image */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="mt-16 overflow-hidden rounded-2xl border border-border box-glow"
        >
          <img
            src={heroImage}
            alt="AI-powered e-waste classification facility with robotic sorting"
            width={1280}
            height={640}
            className="w-full object-cover"
          />
        </motion.div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold text-foreground">How It Works</h2>
          <p className="mt-3 text-muted-foreground">
            Multi-modal classification combining computer vision with sensor data
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:bg-card/80"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-muted-foreground">
          <p>E-Waste Smart Classifier — Built for sustainable electronic waste management</p>
        </div>
      </footer>
    </div>
  );
}
