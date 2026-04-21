import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { 
  Camera, 
  Cpu, 
  Leaf, 
  ShieldAlert, 
  Smartphone, 
  Recycle, 
  ArrowRight,
  Database,
  CheckCircle2
} from "lucide-react";

export const Route = createFileRoute("/guide")({
  component: Guide,
  head: () => ({
    meta: [
      { title: "How It Works — E-Waste Smart Classifier" },
      { name: "description", content: "Learn how our AI-powered e-waste classification and sensor fusion pipeline works." },
    ],
  }),
});

const steps = [
  {
    id: 1,
    title: "1. Capture or Upload Image",
    description: "Start by taking a clear photo of your electronic waste or uploading an existing image. Our system supports various formats and resolutions. The cleaner the image, the better our AI can see the details of the PCB, battery, or casing.",
    icon: Camera,
    color: "from-blue-500/20 to-blue-500/5",
    iconColor: "text-blue-500",
    details: ["High-res upload supported", "Automatic image resizing", "Lighting compensation"]
  },
  {
    id: 2,
    title: "2. Sensor Data Fusion",
    description: "In a real-world sorting facility, environmental sensors supplement visual data. We simulate or accept API inputs for weight, metallic content, and toxicity levels to provide a multi-dimensional analysis that vision alone cannot achieve.",
    icon: Database,
    color: "from-purple-500/20 to-purple-500/5",
    iconColor: "text-purple-500",
    details: ["Metal conductivity check", "Weight measurement", "Hazardous gas trace"]
  },
  {
    id: 3,
    title: "3. Deep Learning Analysis",
    description: "Our core engine uses a trained Convolutional Neural Network (CNN) featuring transfer learning. It analyzes the visual patterns in milliseconds, identifying resistors, capacitors, lithium cells, and plastic casings with high precision.",
    icon: Cpu,
    color: "from-primary/20 to-primary/5",
    iconColor: "text-primary",
    details: ["Computer Vision (CNN)", "Pattern recognition", "Confidence scoring"]
  },
  {
    id: 4,
    title: "4. Categorization & Safety Check",
    description: "The AI cross-references the detected components against a database of e-waste hazards. It flags dangerous items like swollen batteries or toxic components, ensuring they are handled separately from benign plastics and metals.",
    icon: ShieldAlert,
    color: "from-red-500/20 to-red-500/5",
    iconColor: "text-red-500",
    details: ["Hazard detection", "Battery swelling alerts", "Toxicity warnings"]
  },
  {
    id: 5,
    title: "5. Smart Recycling Guidance",
    description: "Finally, the system generates an actionable, step-by-step recycling plan. It tells you exactly how to disassemble the item, which local facilities accept it, and what environmental impact you've prevented.",
    icon: Recycle,
    color: "from-green-500/20 to-green-500/5",
    iconColor: "text-green-500",
    details: ["Disassembly instructions", "Local facility mapping", "Eco-impact tracking"]
  }
];

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { y: 40, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } },
};

function Guide() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <Navbar />

      {/* Header Section */}
      <section className="relative overflow-hidden pt-32 pb-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Leaf className="h-8 w-8" />
            </div>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-bold tracking-tight text-foreground md:text-6xl"
          >
            How the <span className="text-primary text-glow">Magic</span> Works
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg text-muted-foreground md:text-xl"
          >
            We combine state-of-the-art computer vision with physical sensor data to 
            accurately classify and safely manage electronic waste.
          </motion.p>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="mx-auto max-w-5xl px-6">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative mt-8"
        >
          {/* Vertical line connecting steps */}
          <div className="absolute left-8 top-8 bottom-8 w-px bg-border md:left-1/2 hidden md:block" />

          <div className="space-y-12 md:space-y-24">
            {steps.map((step, index) => {
              const isEven = index % 2 === 0;
              return (
                <motion.div 
                  key={step.id} 
                  variants={itemVariants}
                  className={`relative flex flex-col items-center gap-8 md:flex-row ${isEven ? 'md:flex-row-reverse' : ''}`}
                >
                  {/* Content Container */}
                  <div className={`flex-1 w-full ${isEven ? 'md:text-left' : 'md:text-right'}`}>
                    <div className={`rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 transition-transform hover:scale-[1.02] duration-300`}>
                      <h3 className="text-2xl font-semibold text-foreground mb-4">
                        {step.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed mb-6">
                        {step.description}
                      </p>
                      
                      <div className={`flex flex-wrap gap-2 ${isEven ? 'justify-start' : 'justify-start md:justify-end'}`}>
                        {step.details.map((detail, idx) => (
                          <div 
                            key={idx} 
                            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-foreground"
                          >
                            <CheckCircle2 className="h-3 w-3 text-primary" />
                            {detail}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Icon Node */}
                  <div className="absolute left-8 -translate-x-1/2 md:relative md:left-0 md:translate-x-0 z-10 hidden md:flex h-16 w-16 items-center justify-center rounded-full border-4 border-background bg-card shadow-md">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${step.color}`}>
                      <step.icon className={`h-5 w-5 ${step.iconColor}`} />
                    </div>
                  </div>

                  {/* Mobile Icon Node */}
                  <div className="flex md:hidden w-full items-center gap-4 py-2">
                     <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${step.color} shadow-sm border border-border`}>
                      <step.icon className={`h-5 w-5 ${step.iconColor}`} />
                    </div>
                    <div className="h-0.5 flex-1 bg-border" />
                  </div>

                  {/* Spacer for alternating layout */}
                  <div className="hidden flex-1 md:block" />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* Call to action */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.7 }}
        className="mx-auto max-w-4xl px-6 mt-32 text-center"
      >
        <div className="rounded-3xl bg-primary/10 border border-primary/20 p-10 sm:p-14 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          
          <h2 className="relative z-10 text-3xl font-bold text-foreground sm:text-4xl">
            Ready to classify your first item?
          </h2>
          <p className="relative z-10 mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">
            Experience the AI and sensor fusion pipeline in action. Upload an image of an old circuit board or battery to get started.
          </p>
          <div className="relative z-10 mt-8 flex justify-center gap-4">
            <a 
              href="/classify" 
              className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:bg-primary/90 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Start Classification
              <ArrowRight className="ml-2 h-4 w-4" />
            </a>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
