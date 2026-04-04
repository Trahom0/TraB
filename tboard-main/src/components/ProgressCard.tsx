import { motion } from "motion/react";
import { Check } from "lucide-react";

interface TaskItem {
  id: string | number;
  text: string;
  completed: boolean;
}

interface ProgressStat {
  label: string;
  value: string;
  color?: string;
}

interface ProgressCardProps {
  tasks?: TaskItem[];
  stats?: ProgressStat[];
  progressPercent?: number;
  onViewAll?: () => void;
}

export function ProgressCard({ tasks, stats, progressPercent, onViewAll }: ProgressCardProps) {
  const taskList = tasks && tasks.length ? tasks : [
    { id: "placeholder-1", text: "—", completed: false },
    { id: "placeholder-2", text: "—", completed: false },
    { id: "placeholder-3", text: "—", completed: false },
    { id: "placeholder-4", text: "—", completed: false },
  ];

  const statList = stats && stats.length
    ? stats
    : [
        { label: "Completed", value: "—", color: "text-[var(--color-success)]" },
        { label: "This Week", value: "—", color: "text-[var(--color-text-primary)]" },
      ];

  const progressValue = typeof progressPercent === "number" ? `${Math.round(progressPercent)}%` : "—";

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
    >
      <h3 className="text-[var(--color-text-primary)] mb-4 font-semibold">
        Today's Tasks
      </h3>

      <div className="relative w-full h-32 sm:h-40 rounded-2xl overflow-hidden mb-4 bg-gradient-to-br from-[var(--color-success)]/20 to-[var(--color-success)]/5">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] mb-1">
              {progressValue}
            </div>
            <div className="text-sm text-[var(--color-text-secondary)] font-light">
              Daily Progress
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {statList.map((stat) => (
          <div
            key={stat.label}
            className="bg-[var(--color-bg-secondary)] rounded-2xl p-3 text-center"
          >
            <div className={`text-2xl font-bold ${stat.color || "text-[var(--color-text-primary)]"} mb-1`}>
              {stat.value}
            </div>
            <div className="text-xs text-[var(--color-text-muted)] font-light">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {taskList.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.7 + index * 0.1 }}
            className="flex items-center gap-3"
          >
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                item.completed
                  ? "bg-[var(--color-success)] border-[var(--color-success)]"
                  : "border-[var(--color-border)] hover:border-[var(--color-text-muted)]"
              }`}
            >
              {item.completed && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
            </div>
            <span
              className={`text-sm ${
                item.completed
                  ? "text-[var(--color-text-muted)] line-through"
                  : "text-[var(--color-text-primary)]"
              }`}
            >
              {item.text}
            </span>
          </motion.div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: onViewAll ? 1.02 : 1 }}
        whileTap={{ scale: onViewAll ? 0.98 : 1 }}
        className={`w-full mt-4 py-3 rounded-full font-medium shadow-[var(--shadow-card)] transition-shadow duration-200 ${
          onViewAll
            ? "bg-gradient-to-r from-[var(--color-success)] to-[var(--color-primary-dark)] text-white hover:shadow-[var(--shadow-soft)]"
            : "bg-gradient-to-r from-[var(--color-success)] to-[var(--color-primary-dark)] text-white"
        }`}
        onClick={onViewAll}
      >
        View All Tasks
      </motion.button>
    </motion.div>
  );
}
