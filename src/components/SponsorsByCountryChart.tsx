import { motion } from "motion/react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type CountryPoint = { country: string; count: number };

const palette = [
  "var(--color-success)",
  "var(--color-primary)",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#0ea5e9",
];

const formatNumber = (value?: number) => (typeof value === "number" ? value.toLocaleString() : "0");

export function SponsorsByCountryChart({ data }: { data?: CountryPoint[] }) {
  const chartData = data && data.length ? data : [];
  const total = chartData.reduce((sum, point) => sum + (point.count || 0), 0);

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
            Sponsors by Country
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] font-light">
            Distribution of active sponsors
          </p>
        </div>
        <div className="text-sm text-[var(--color-text-secondary)]">
          Total:{" "}
          <span className="text-[var(--color-success)] font-semibold">
            {formatNumber(total)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 items-center">
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="country"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
              >
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={palette[index % palette.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [formatNumber(value as number), "Sponsors"]}
                contentStyle={{
                  backgroundColor: "var(--color-bg-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "12px",
                  boxShadow: "var(--shadow-card)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {chartData.map((item, index) => (
            <div key={item.country} className="flex items-center gap-3">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: palette[index % palette.length] }}
              />
              <div className="text-sm text-[var(--color-text-secondary)]">
                <span className="font-medium text-[var(--color-text-primary)]">{item.country}</span>{" "}
                <span className="text-[var(--color-text-muted)]">({formatNumber(item.count)})</span>
              </div>
            </div>
          ))}
          {chartData.length === 0 && (
            <p className="text-sm text-[var(--color-text-muted)]">No sponsor data</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default SponsorsByCountryChart;
