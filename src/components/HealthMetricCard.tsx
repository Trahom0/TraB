import { motion } from "motion/react";
import { LucideIcon } from "lucide-react";

interface HealthMetricCardProps {
  title: string;
  value: string;
  unit: string;
  change?: number | null;
  status?: "good" | "warning" | "danger" | "neutral";
  icon: LucideIcon;
  delay?: number;
}

export function HealthMetricCard({
  title,
  value,
  unit,
  change,
  status = "neutral",
  icon: Icon,
  delay = 0,
}: HealthMetricCardProps) {
  const statusColors = {
    good: "text-[var(--color-success)]",
    warning: "text-[var(--color-warning)]",
    danger: "text-[var(--color-danger)]",
    neutral: "text-[var(--color-text-secondary)]",
  };

  const statusBg = {
    good: "bg-[#6dd400]/10",
    warning: "bg-[#ff9f1f]/10",
    danger: "bg-[#ff4f6b]/10",
    neutral: "bg-[var(--color-bg-secondary)]",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)] hover:shadow-[var(--shadow-glass)] transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <div
          className={`${statusBg[status]} rounded-full p-3 w-12 h-12 flex items-center justify-center flex-shrink-0`}
        >
          <Icon className={`w-6 h-6 ${statusColors[status]}`} />
        </div>

        <motion.div
          className={`${statusBg[status]} ${statusColors[status]} px-3 py-1.5 rounded-full flex items-center gap-1.5`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.3, duration: 0.3 }}
        >
          <span className="text-xs font-medium whitespace-nowrap">
            {typeof change === "number" ? `${change > 0 ? "↑" : "↓"} ${Math.abs(change)}%` : "—"}
          </span>
        </motion.div>
      </div>
      <p className="text-[var(--color-text-secondary)] mb-2 font-light tracking-wide uppercase text-xs truncate">
        {title}
      </p>
      <div className="flex items-baseline gap-2 flex-wrap">
        <motion.span
          className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] break-words"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.2, duration: 0.3 }}
        >
          {value}
        </motion.span>
        <span className="text-[var(--color-text-muted)] font-light text-sm whitespace-nowrap">{unit}</span>
      </div>
    </motion.div>
  );
}
