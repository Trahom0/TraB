import { motion } from "motion/react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

type VitalsPoint = { time: string; heartRate: number; bloodPressure: number };

export function VitalsChart({ data }: { data?: VitalsPoint[] }) {
  const chartData = data && data.length ? data : [];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="min-w-0">
          <h3 className="text-[var(--color-text-primary)] mb-1 font-semibold">
            Weekly Enrollment
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] font-light">
            Children enrolled & meals served • <span className="text-[var(--color-success)] font-medium">Active</span>
          </p>
        </div>
        <div className="flex gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[var(--color-primary)]" />
            <span className="text-sm text-[var(--color-text-secondary)] whitespace-nowrap">
              Enrolled
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[var(--color-text-primary)]" />
            <span className="text-sm text-[var(--color-text-secondary)] whitespace-nowrap">
              Meals Served
            </span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorHR" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--color-primary)"
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor="var(--color-primary)"
                stopOpacity={0}
              />
            </linearGradient>
            <linearGradient id="colorBP" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--color-text-primary)"
                stopOpacity={0.2}
              />
              <stop
                offset="95%"
                stopColor="var(--color-text-primary)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-divider)"
            vertical={false}
          />
          <XAxis
            dataKey="time"
            stroke="var(--color-text-muted)"
            style={{ fontSize: "12px" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--color-text-muted)"
            style={{ fontSize: "12px" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-bg-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              boxShadow: "var(--shadow-card)",
            }}
          />
          <Area
            type="monotone"
            dataKey="heartRate"
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            fill="url(#colorHR)"
            name="Enrolled"
          />
          <Area
            type="monotone"
            dataKey="bloodPressure"
            stroke="var(--color-text-primary)"
            strokeWidth={2.5}
            fill="url(#colorBP)"
            name="Meals Served"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
