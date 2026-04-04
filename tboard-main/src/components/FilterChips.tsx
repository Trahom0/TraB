import { motion } from "motion/react";
import { useState } from "react";

interface FilterChipsProps {
  options: string[];
  defaultSelected?: string;
  label?: string;
}

export function FilterChips({ options, defaultSelected, label }: FilterChipsProps) {
  const [selected, setSelected] = useState(defaultSelected || options[0]);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {label && (
        <span className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wide mr-1">
          {label}
        </span>
      )}
      {options.map((option, index) => (
        <motion.button
          key={option}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSelected(option)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
            selected === option
              ? "bg-[var(--color-text-primary)] text-white shadow-[var(--shadow-card)]"
              : "bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:border-[var(--color-text-muted)]"
          }`}
        >
          {option}
        </motion.button>
      ))}
    </div>
  );
}
