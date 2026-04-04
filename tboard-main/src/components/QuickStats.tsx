import { motion } from "motion/react";

interface QuickStatsData {
  maleOrphans?: number;
  femaleOrphans?: number;
  maleOrphansPercent?: string;
  femaleOrphansPercent?: string;
  averageAge?: number;
  ageRange?: string;
  fatherDeceased?: number;
  motherDeceased?: number;
  bothDeceased?: number;
}

const formatNumber = (value?: number) => (typeof value === "number" ? value.toLocaleString() : "—");
const formatDecimal = (value?: number) => (typeof value === "number" ? value.toFixed(2) : "—");

export function QuickStats({ data }: { data?: QuickStatsData }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
    >
      <h3 className="text-[var(--color-text-primary)] mb-4 font-semibold">
        Demographics
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-[var(--color-bg-secondary)] rounded-2xl p-4"
        >
          <div className="text-xs text-[var(--color-text-muted)] font-light uppercase tracking-wide mb-2">
            Male Orphans
          </div>
          <div className="flex flex-col gap-1 mb-1">
            <span className="text-3xl font-bold text-[var(--color-text-primary)]">
              {formatNumber(data?.maleOrphans)}
            </span>
            <span className="text-xs text-[var(--color-text-muted)] font-light">
              {data?.maleOrphansPercent || "—"}
            </span>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="bg-[var(--color-bg-secondary)] rounded-2xl p-4"
        >
          <div className="text-xs text-[var(--color-text-muted)] font-light uppercase tracking-wide mb-2">
            Female Orphans
          </div>
          <div className="flex flex-col gap-1 mb-1">
            <span className="text-3xl font-bold text-[var(--color-text-primary)]">
              {formatNumber(data?.femaleOrphans)}
            </span>
            <span className="text-xs text-[var(--color-text-muted)] font-light">
              {data?.femaleOrphansPercent || "—"}
            </span>
          </div>
        </motion.div>
      </div>
      <div className="bg-[var(--color-bg-secondary)] rounded-2xl p-4 mb-4">
        <div className="text-xs text-[var(--color-text-muted)] font-light uppercase tracking-wide mb-2">
          Average Age
        </div>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl font-bold text-[var(--color-text-primary)]">
            {formatDecimal(data?.averageAge)}
          </span>
          <span className="text-sm text-[var(--color-text-muted)] font-light">
            years
          </span>
        </div>
        <div className="text-xs text-[var(--color-text-secondary)] font-light">
          {data?.ageRange ? `between ${data.ageRange}` : "—"}
        </div>
      </div>
      <h3 className="text-[var(--color-text-primary)] mb-3 font-semibold">
        Parental Status
      </h3>
      <div className="space-y-2">
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-secondary)] font-light">Father Deceased</span>
          <span className="text-xl font-bold text-[var(--color-text-primary)]">{formatNumber(data?.fatherDeceased)}</span>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-secondary)] font-light">Mother Deceased</span>
          <span className="text-xl font-bold text-[var(--color-text-primary)]">{formatNumber(data?.motherDeceased)}</span>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-secondary)] font-light">Both Deceased</span>
          <span className="text-xl font-bold text-[var(--color-text-primary)]">{formatNumber(data?.bothDeceased)}</span>
        </div>
      </div>
    </motion.div>
  );
}

export default QuickStats;
