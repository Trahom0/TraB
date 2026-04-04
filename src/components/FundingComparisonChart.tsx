import { motion } from "motion/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type FundingSummary = { received: number; delivered: number; gap: number };

const formatNumber = (value?: number) => (typeof value === "number" ? value.toLocaleString() : "0");

export function FundingComparisonChart({ data }: { data?: FundingSummary }) {
  const received = data?.received ?? 0;
  const delivered = data?.delivered ?? 0;
  const gap = data?.gap ?? Math.max(0, received - delivered);

  const chartData = [
    { name: "Received", value: received },
    { name: "Delivered", value: delivered },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.45 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
    >
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="min-w-0">
          <h3 className="text-[var(--color-text-primary)] mb-1 font-semibold">
            Sponsorship Funds
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] font-light">
            Received vs Delivered (with proof)
          </p>
        </div>
        <div className="text-sm text-[var(--color-text-secondary)]">
          Gap:{" "}
          <span className="text-[var(--color-warning)] font-semibold">
            ${formatNumber(gap)}
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-divider)" vertical={false} />
          <XAxis
            dataKey="name"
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
            formatter={(value) => [`$${formatNumber(value as number)}`, "Amount"]}
            contentStyle={{
              backgroundColor: "var(--color-bg-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              boxShadow: "var(--shadow-card)",
            }}
          />
          <Bar dataKey="value" fill="var(--color-success)" radius={[8, 8, 8, 8]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export default FundingComparisonChart;
