import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Target, Layers } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
  head: () => ({
    meta: [
      { title: "Dashboard — E-Waste Smart Classifier" },
      { name: "description", content: "View classification analytics, confusion matrix, and accuracy metrics for the e-waste classifier." },
    ],
  }),
});

const classificationData = [
  { name: "Battery", count: 234, color: "oklch(0.63 0.24 25)" },
  { name: "PCB", count: 187, color: "oklch(0.72 0.19 155)" },
  { name: "Plastic", count: 312, color: "oklch(0.65 0.15 240)" },
  { name: "Metal Scrap", count: 156, color: "oklch(0.80 0.18 85)" },
  { name: "Mixed Waste", count: 89, color: "oklch(0.60 0.02 250)" },
];

const confusionMatrix = [
  { actual: "Battery", Battery: 92, PCB: 3, Plastic: 1, Metal: 2, Mixed: 2 },
  { actual: "PCB", Battery: 4, PCB: 88, Plastic: 2, Metal: 4, Mixed: 2 },
  { actual: "Plastic", Battery: 1, PCB: 2, Plastic: 91, Metal: 3, Mixed: 3 },
  { actual: "Metal", Battery: 2, PCB: 5, Plastic: 3, Metal: 87, Mixed: 3 },
  { actual: "Mixed", Battery: 3, PCB: 4, Plastic: 5, Metal: 4, Mixed: 84 },
];

const radarData = [
  { metric: "Precision", value: 91 },
  { metric: "Recall", value: 88 },
  { metric: "F1 Score", value: 89 },
  { metric: "Accuracy", value: 92 },
  { metric: "AUC-ROC", value: 95 },
];

const stats = [
  { label: "Total Classifications", value: "978", icon: Layers, change: "+12.5%" },
  { label: "Model Accuracy", value: "92.4%", icon: Target, change: "+2.1%" },
  { label: "Avg Confidence", value: "87.6%", icon: TrendingUp, change: "+1.8%" },
  { label: "Categories", value: "5", icon: BarChart3, change: "Stable" },
];

function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-7xl px-6 pb-20 pt-24">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-foreground">
            Analytics <span className="text-primary">Dashboard</span>
          </h1>
          <p className="mt-2 text-muted-foreground">
            Model performance metrics and classification statistics
          </p>
        </div>

        {/* Stats cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <stat.icon className="h-5 w-5 text-muted-foreground" />
                <span className="text-xs font-medium text-primary">{stat.change}</span>
              </div>
              <p className="mt-3 text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-xl border border-border bg-card p-6"
          >
            <h3 className="text-sm font-semibold text-foreground">Classification Distribution</h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classificationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.015 250)" />
                  <XAxis dataKey="name" tick={{ fill: "oklch(0.60 0.02 250)", fontSize: 12 }} />
                  <YAxis tick={{ fill: "oklch(0.60 0.02 250)", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.17 0.015 250)",
                      border: "1px solid oklch(0.25 0.015 250)",
                      borderRadius: "8px",
                      color: "oklch(0.93 0.01 250)",
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {classificationData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Pie */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-xl border border-border bg-card p-6"
          >
            <h3 className="text-sm font-semibold text-foreground">Category Breakdown</h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={classificationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    dataKey="count"
                    nameKey="name"
                    stroke="oklch(0.13 0.015 250)"
                    strokeWidth={2}
                  >
                    {classificationData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.17 0.015 250)",
                      border: "1px solid oklch(0.25 0.015 250)",
                      borderRadius: "8px",
                      color: "oklch(0.93 0.01 250)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {classificationData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  {d.name}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Radar */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="rounded-xl border border-border bg-card p-6"
          >
            <h3 className="text-sm font-semibold text-foreground">Model Performance Metrics</h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="oklch(0.25 0.015 250)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "oklch(0.60 0.02 250)", fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    dataKey="value"
                    stroke="oklch(0.75 0.18 155)"
                    fill="oklch(0.75 0.18 155)"
                    fillOpacity={0.2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Confusion Matrix */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="rounded-xl border border-border bg-card p-6"
          >
            <h3 className="text-sm font-semibold text-foreground">Confusion Matrix (%)</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-muted-foreground">Actual ↓ / Pred →</th>
                    {["Battery", "PCB", "Plastic", "Metal", "Mixed"].map((h) => (
                      <th key={h} className="p-2 text-center text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {confusionMatrix.map((row) => (
                    <tr key={row.actual}>
                      <td className="p-2 font-medium text-foreground">{row.actual}</td>
                      {[row.Battery, row.PCB, row.Plastic, row.Metal, row.Mixed].map((val, i) => {
                        const isDiagonal = (
                          (row.actual === "Battery" && i === 0) ||
                          (row.actual === "PCB" && i === 1) ||
                          (row.actual === "Plastic" && i === 2) ||
                          (row.actual === "Metal" && i === 3) ||
                          (row.actual === "Mixed" && i === 4)
                        );
                        return (
                          <td
                            key={i}
                            className={`p-2 text-center font-mono ${
                              isDiagonal
                                ? "bg-primary/15 font-bold text-primary"
                                : val > 3
                                  ? "text-hazardous/80"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
