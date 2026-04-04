import { motion } from "motion/react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type ActivityPoint = { day: string; newOrphans: number; approvedOrphans: number; sponsoredOrphans: number };

export function ActivityChart({ data }: { data?: ActivityPoint[] }) {
  const chartData = data && data.length ? data : [];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="min-w-0">
          <h3 className="text-[var(--color-text-primary)] mb-1 font-semibold">
            Weekly Orphan Status
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] font-light">
            New, approved, and sponsored orphans •{" "}
            <span className="text-[var(--color-success)] font-medium">Live</span>
          </p>
        </div>
        <div className="flex gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[var(--color-primary)]" />
            <span className="text-sm text-[var(--color-text-secondary)] whitespace-nowrap">
              New
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[var(--color-text-primary)]" />
            <span className="text-sm text-[var(--color-text-secondary)] whitespace-nowrap">
              Approved
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[var(--color-primary-dark)]" />
            <span className="text-sm text-[var(--color-text-secondary)] whitespace-nowrap">
              Sponsored
            </span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-divider)"
            vertical={false}
          />
          <XAxis
            dataKey="day"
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
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-bg-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              boxShadow: "var(--shadow-card)",
            }}
          />
          <Line
            type="monotone"
            dataKey="newOrphans"
            stroke="var(--color-primary)"
            strokeWidth={3}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="approvedOrphans"
            stroke="var(--color-text-primary)"
            strokeWidth={3}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="sponsoredOrphans"
            stroke="var(--color-primary-dark)"
            strokeWidth={3}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export default ActivityChart;
