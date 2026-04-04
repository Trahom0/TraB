import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Search, Grid3x3, List, UserPlus, Heart } from "lucide-react";
import { useSponsorships } from "../hooks/useSponsorships";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import type { Sponsorship as SponsorshipApi } from "../types";

type FilterType = string;
type ViewType = "card" | "list";

type SponsorshipStatus = "Active" | "Pending" | "Completed" | "Cancelled";

interface Sponsorship {
  id: string;
  sponsorName: string;
  orphanName: string;
  monthlyAmount: string;
  totalDonated: string;
  startDate: string;
  status: SponsorshipStatus;
  nextPayment?: string;
}

interface SponsorshipsPageProps {
  onViewSponsorship: (sponsorshipId: string) => void;
}

const fallbackFilters: FilterType[] = ["All", "Active", "Pending", "Completed", "Cancelled"];

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const normalizeSponsorship = (s: SponsorshipApi): Sponsorship => {
  const statusMap: Record<string, SponsorshipStatus> = {
    active: "Active",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  return {
    id: s.id,
    sponsorName: (s as any).sponsorName ?? "",
    orphanName: (s as any).orphanName ?? "",
    monthlyAmount: (s as any).monthlyAmount ? `$${(s as any).monthlyAmount}` : "",
    totalDonated: (s as any).totalPaid ? `$${(s as any).totalPaid}` : "",
    startDate: s.startDate ?? (s as any).createdAt ?? "",
    status: statusMap[String(s.status || "").toLowerCase()] || "Pending",
    nextPayment: (s as any).nextPayment,
  };
};

function SponsorshipCard({ sponsorship, index, onView }: { sponsorship: Sponsorship; index: number; onView: (id: string) => void }) {
  const getStatusColor = (status: SponsorshipStatus) => {
    switch (status) {
      case "Active": return "bg-green-500/10 text-green-600";
      case "Completed": return "bg-[var(--color-success)]/10 text-[var(--color-success)]";
      case "Pending": return "bg-blue-500/10 text-blue-600";
      case "Cancelled": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: "easeOut" }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-[var(--color-bg-card)] rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)] hover:shadow-[var(--shadow-glass)] cursor-pointer"
      onClick={() => onView(sponsorship.id)}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">{sponsorship.sponsorName}</div>
          <div className="text-xs text-[var(--color-text-muted)]">{sponsorship.orphanName}</div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(sponsorship.status)}`}>
          {sponsorship.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
          <div className="text-xs text-[var(--color-text-muted)] mb-1">Monthly</div>
          <div className="font-semibold text-[var(--color-text-primary)]">{sponsorship.monthlyAmount || "-"}</div>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
          <div className="text-xs text-[var(--color-text-muted)] mb-1">Total</div>
          <div className="font-semibold text-[var(--color-text-primary)]">{sponsorship.totalDonated || "-"}</div>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
          <div className="text-xs text-[var(--color-text-muted)] mb-1">Start Date</div>
          <div className="text-sm text-[var(--color-text-secondary)]">{formatDate(sponsorship.startDate)}</div>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
          <div className="text-xs text-[var(--color-text-muted)] mb-1">Next Payment</div>
          <div className="text-sm text-[var(--color-text-secondary)]">{formatDate(sponsorship.nextPayment)}</div>
        </div>
      </div>
    </motion.div>
  );
}

export function SponsorshipsPage({ onViewSponsorship }: SponsorshipsPageProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewType, setViewType] = useState<ViewType>("list");
  const { data: apiFilters } = useFilterOptions("sponsorships");
  const filters = apiFilters && apiFilters.length ? ["All", ...apiFilters.filter((f) => f !== "All")] : fallbackFilters;

  useEffect(() => {
    if (!filters.includes(selectedFilter)) {
      setSelectedFilter(filters[0] ?? "All");
    }
  }, [filters, selectedFilter]);

  const queryParams = {
    search: searchQuery || undefined,
    status: selectedFilter !== "All" ? selectedFilter : undefined,
  };

  const { data: apiSponsorships, isLoading, isError, refetch } = useSponsorships(queryParams);
  const normalized = apiSponsorships?.data?.map(normalizeSponsorship) ?? [];
  const source = normalized;
  const total = apiSponsorships?.pagination?.total ?? source.length;

  const filtered = source.filter((s) => {
    const matchesFilter = selectedFilter === "All" || s.status === selectedFilter;
    const matchesSearch = s.sponsorName.toLowerCase().includes(searchQuery.toLowerCase()) || s.orphanName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (isLoading && source.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {isError && (
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] rounded-2xl p-4 flex items-center justify-between gap-3">
          <span>Unable to load sponsorships from the API.</span>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200"
          >
            Retry
          </button>
        </div>
      )}

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h2 className="text-[var(--color-text-secondary)] mb-2">Sponsorships</h2>
        <h1 className="text-[var(--color-text-primary)] mb-1">Active Sponsorships</h1>
        <p className="text-[var(--color-text-secondary)]">Total: <span className="text-[var(--color-success)] font-medium">{total}</span></p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1 max-w-xl w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search sponsorships by sponsor or orphan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full bg-[var(--color-bg-card)] backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-success)] transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          {filters.map((filter) => (
            <motion.button
              key={filter}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedFilter(filter)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                selectedFilter === filter
                  ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-card)]"
                  : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
              }`}
            >
              {filter}
            </motion.button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewType("card")}
            className={`p-3 rounded-full transition-all duration-200 ${
              viewType === "card"
                ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
            }`}
          >
            <Grid3x3 className="w-5 h-5" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewType("list")}
            className={`p-3 rounded-full transition-all duration-200 ${
              viewType === "list"
                ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
            }`}
          >
            <List className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.div>

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${
          viewType === "card" ? "md:grid" : "md:hidden"
        }`}
      >
        {filtered.map((s, i) => (
          <SponsorshipCard key={s.id} sponsorship={s} index={i} onView={onViewSponsorship} />
        ))}
      </div>
      <div className={`hidden md:block ${viewType === "list" ? "md:block" : "md:hidden"}`}>
        <div className="space-y-3">
          {filtered.map((s) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-[var(--color-bg-card)] rounded-2xl p-4 border border-[var(--color-border)] cursor-pointer"
              onClick={() => onViewSponsorship(s.id)}
            >
              <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 items-center">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-border)] flex items-center justify-center">
                  <Heart className="w-5 h-5 text-[var(--color-success)]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[var(--color-text-muted)]">Sponsor</div>
                  <div className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{s.sponsorName}</div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[var(--color-text-muted)]">Orphan</div>
                  <div className="text-sm text-[var(--color-text-secondary)] truncate">{s.orphanName}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[var(--color-text-muted)]">Monthly</div>
                  <div className="text-sm font-semibold text-[var(--color-text-primary)]">{s.monthlyAmount || "-"}</div>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]">{s.status}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <p className="text-[var(--color-text-secondary)]">No sponsorships found</p>
        </motion.div>
      )}
    </div>
  );
}
