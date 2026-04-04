import { motion } from "motion/react";
import { AlertCircle, CheckCircle, Info } from "lucide-react";

type AlertItem = {
  id: string | number;
  type: "success" | "warning" | "info";
  title: string;
  message: string;
  time: string;
};

export function RecentAlerts({ alerts }: { alerts?: AlertItem[] }) {
  const iconMap = {
    success: CheckCircle,
    warning: AlertCircle,
    info: Info,
  };

  const colorMap = {
    success: {
      icon: "text-[var(--color-success)]",
      bg: "bg-[#6dd400]/10",
    },
    warning: {
      icon: "text-[var(--color-warning)]",
      bg: "bg-[#ff9f1f]/10",
    },
    info: {
      icon: "text-[var(--color-text-primary)]",
      bg: "bg-[var(--color-text-primary)]/10",
    },
  };

  const placeholderAlerts: AlertItem[] = [
    { id: "placeholder-1", type: "info", title: "—", message: "—", time: "—" },
    { id: "placeholder-2", type: "info", title: "—", message: "—", time: "—" },
    { id: "placeholder-3", type: "info", title: "—", message: "—", time: "—" },
  ];

  const alertData = alerts && alerts.length ? alerts : placeholderAlerts;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
    >
      <h3 className="text-[var(--color-text-primary)] mb-4 font-semibold">Recent Alerts</h3>
      <div className="space-y-4">
        {alertData.map((alert, index) => {
          const Icon = iconMap[alert.type as keyof typeof iconMap];
          const colors = colorMap[alert.type as keyof typeof colorMap];

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
              className="flex gap-4 p-4 rounded-2xl bg-[var(--color-bg-secondary)] hover:bg-white/60 transition-colors duration-200 border border-transparent hover:border-[var(--color-divider)]"
            >
              <div className={`${colors.bg} rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${colors.icon}`} strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[var(--color-text-primary)] mb-1">
                  {alert.title}
                </p>
                <p className="text-sm text-[var(--color-text-secondary)] mb-1 font-light">
                  {alert.message}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] font-light">
                  {alert.time}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default RecentAlerts;
