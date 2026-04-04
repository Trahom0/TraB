import { Users, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import { LoadingSpinner } from "./LoadingSpinner";
import { Header } from "./Header";
import QuickStats from "./QuickStats";
import ActivityChart from "./ActivityChart";
import FundingTrendChart from "./FundingTrendChart";
import SponsorsByCountryChart from "./SponsorsByCountryChart";
import FundingComparisonChart from "./FundingComparisonChart";
import RecentAlerts from "./RecentAlerts";
import { HealthMetricCard } from "./HealthMetricCard";
import { ProgressCard } from "./ProgressCard";

type DashboardStats = {
  totalOrphans?: number;
  newOrphans?: number;
  approvedOrphans?: number;
  sponsoredOrphans?: number;
  totalGuardians?: number;
  activeSponsors?: number;
  monthlyContributions?: number;
  activityData?: Array<{ day: string; newOrphans: number; approvedOrphans: number; sponsoredOrphans: number }>;
  vitalsData?: Array<{ time: string; heartRate: number; bloodPressure: number }>;
  recentAlerts?: Array<{ id: string | number; type: "success" | "warning" | "info"; title: string; message: string; time: string }>;
  fundingSeries?: Array<{ month: string; amount: number }>;
  sponsorCountries?: Array<{ country: string; count: number }>;
  fundingSummary?: { received: number; delivered: number; gap: number };
  demographics?: {
    maleOrphans?: number;
    femaleOrphans?: number;
    maleOrphansPercent?: string;
    femaleOrphansPercent?: string;
    averageAge?: number;
    ageRange?: string;
    fatherDeceased?: number;
    motherDeceased?: number;
    bothDeceased?: number;
  };
  tasks?: Array<{ id: string | number; text: string; completed: boolean }>;
  taskStats?: Array<{ label: string; value: string; color?: string }>;
  taskProgress?: number;
};

const formatNumber = (value?: number) => (typeof value === "number" ? value.toLocaleString() : "—");

export default function Dashboard() {
  const { data: stats, isLoading, error } = useQuery<DashboardStats>({
    queryKey: ["dashboard-stats"],
    queryFn: ({ signal }) => api.getDashboardStats({ signal }),
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const errorMessage = error instanceof Error ? error.message : error ? "Failed to load dashboard" : null;

  const metrics = [
    {
      title: "Total Orphans",
      value: formatNumber(stats?.totalOrphans),
      unit: "children",
      icon: Users,
      status: "good" as const,
      change: null,
    },
    {
      title: "New Orphans",
      value: formatNumber(stats?.newOrphans),
      unit: "enrolled",
      icon: Users,
      status: "good" as const,
      change: null,
    },
    {
      title: "Approved",
      value: formatNumber(stats?.approvedOrphans),
      unit: "orphans",
      icon: Users,
      status: "good" as const,
      change: null,
    },
    {
      title: "Sponsored",
      value: formatNumber(stats?.sponsoredOrphans),
      unit: "orphans",
      icon: Heart,
      status: "good" as const,
      change: null,
    },
  ];

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] rounded-2xl p-4">
          {errorMessage}
        </div>
      )}

      <Header />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 w-full">
        <div className="space-y-6 min-w-0 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
            {metrics.map((metric, index) => (
              <HealthMetricCard
                key={metric.title}
                title={metric.title}
                value={metric.value}
                unit={metric.unit}
                status={metric.status}
                change={metric.change}
                icon={metric.icon}
                delay={index * 0.1}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6">
            <ActivityChart data={stats?.activityData} />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <FundingTrendChart data={stats?.fundingSeries} />
            <SponsorsByCountryChart data={stats?.sponsorCountries} />
          </div>

          <FundingComparisonChart data={stats?.fundingSummary} />

          <RecentAlerts alerts={stats?.recentAlerts} />
        </div>

        <div className="space-y-6 min-w-0 w-full">
          <QuickStats data={stats?.demographics} />
          <ProgressCard tasks={stats?.tasks} stats={stats?.taskStats} progressPercent={stats?.taskProgress} />
        </div>
      </div>
    </div>
  );
}

export { Dashboard };
