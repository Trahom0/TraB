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

type FundingPoint = { month: string; amount: number };

const formatAmount = (value?: number) => (typeof value === "number" ? value.toLocaleString() : "0");

export function FundingTrendChart({ data }: { data?: FundingPoint[] }) {
  const chartData = data && data.length ? data : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="min-w-0">
          <h3 className="text-[var(--color-text-primary)] mb-1 font-semibold">
            Funds Delivered to Orphans
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] font-light">
            Monthly delivered payments (with proof)
          </p>
        </div>
        <div className="text-sm text-[var(--color-text-secondary)]">
          Total:{" "}
          <span className="text-[var(--color-success)] font-semibold">
            ${formatAmount(chartData.reduce((sum, point) => sum + (point.amount || 0), 0))}
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={chartData}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-divider)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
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
            formatter={(value) => [`$${formatAmount(value as number)}`, "Delivered"]}
            contentStyle={{
              backgroundColor: "var(--color-bg-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              boxShadow: "var(--shadow-card)",
            }}
          />
          <Line
            type="monotone"
            dataKey="amount"
            stroke="var(--color-success)"
            strokeWidth={3}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export default FundingTrendChart;
