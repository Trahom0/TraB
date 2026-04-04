import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Search, Grid, List, UserCheck, Mail, Phone, ArrowUp, ArrowDown } from "lucide-react";
import { useGuardians } from "../hooks/useGuardians";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import type { Guardian as GuardianApi } from "../types";

type FilterType = string;
type ViewType = "cards" | "list";
type SortType = "createdAt" | "counts" | "revised" | "name";
type SortDirection = "asc" | "desc";

interface Guardian {
  id: string;
  nationalId: string;
  name: string;
  counts: number;
  revised: number;
  email: string;
  phoneNumber: string;
  createdAt: string;
  status: FilterType;
}

interface GuardiansPageProps {
  onViewGuardian?: (guardianId: string) => void;
}

const fallbackFilters: FilterType[] = ["Active", "Verified", "Pending", "Inactive", "Others"];

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const normalizeGuardian = (guardian: GuardianApi): Guardian => {
  const statusMap: Record<string, FilterType> = {
    active: "Active",
    verified: "Verified",
    pending: "Pending",
    rejected: "Inactive",
    inactive: "Inactive",
  };

  const statusRaw = String((guardian as any).verificationStatus || (guardian as any).status || "").toLowerCase();

  return {
    id: guardian.id,
    nationalId: guardian.nationalId ?? (guardian as any).nationalId ?? "",
    name: guardian.name,
    counts: guardian.orphansCount ?? 0,
    revised: (guardian as any).revisedCount ?? 0,
    email: guardian.email ?? "",
    phoneNumber: guardian.phone ?? "",
    createdAt: guardian.joinDate ?? (guardian as any).createdAt ?? "",
    status: statusMap[statusRaw] || "Others",
  };
};

function FilterChip({ label, isActive, onClick }: { label: FilterType; isActive: boolean; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`px-6 py-2.5 rounded-full transition-all duration-200 whitespace-nowrap ${
        isActive
          ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-card)]"
          : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
      }`}
    >
      <span className="text-sm font-medium">{label}</span>
    </motion.button>
  );
}

function GuardianCard({ guardian, index, onViewGuardian }: { guardian: Guardian; index: number; onViewGuardian?: (guardianId: string) => void }) {
  const getStatusColor = (status: FilterType) => {
    switch (status) {
      case "Active": return "bg-green-500/10 text-green-600";
      case "Verified": return "bg-[var(--color-success)]/10 text-[var(--color-success)]";
      case "Pending": return "bg-blue-500/10 text-blue-600";
      case "Inactive": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.4, 
        delay: index * 0.05,
        ease: "easeOut"
      }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={() => onViewGuardian?.(guardian.id)}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)] hover:shadow-[var(--shadow-glass)] cursor-pointer transition-shadow duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center"
          >
            <UserCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">{guardian.name || "—"}</h4>
            <p className="text-xs text-[var(--color-text-muted)]">{guardian.nationalId || "—"}</p>
          </div>
        </div>
        <motion.span 
          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(guardian.status)}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.05 + 0.2, duration: 0.3 }}
        >
          {guardian.status}
        </motion.span>
      </div>

      <div className="space-y-2.5 mb-4">
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-muted)]">Counts</span>
          <span className="text-sm font-medium text-[var(--color-text-primary)]">{guardian.counts}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
            <div className="text-xs text-[var(--color-text-muted)] mb-1">Revised</div>
            <div className="font-semibold text-[var(--color-text-primary)]">{guardian.revised}</div>
          </div>
          <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
            <div className="text-xs text-[var(--color-text-muted)] mb-1">Created</div>
            <div className="font-semibold text-[var(--color-text-primary)]">{formatDate(guardian.createdAt)}</div>
          </div>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-2">
          <Mail className="w-4 h-4 text-[var(--color-text-muted)] flex-shrink-0" />
          <span className="text-sm text-[var(--color-text-secondary)] truncate">{guardian.email || "—"}</span>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-2">
          <Phone className="w-4 h-4 text-[var(--color-text-muted)] flex-shrink-0" />
          <span className="text-sm text-[var(--color-text-secondary)] truncate">{guardian.phoneNumber || "—"}</span>
        </div>
      </div>

      <motion.button 
        className="w-full py-2.5 px-4 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
      >
        View Details
      </motion.button>
    </motion.div>
  );
}

function GuardianListItem({ guardian, onViewGuardian }: { guardian: Guardian; onViewGuardian?: (guardianId: string) => void }) {
  const getStatusColor = (status: FilterType) => {
    switch (status) {
      case "Active": return "bg-green-500/10 text-green-600";
      case "Verified": return "bg-[var(--color-success)]/10 text-[var(--color-success)]";
      case "Pending": return "bg-blue-500/10 text-blue-600";
      case "Inactive": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ x: 4 }}
      onClick={() => onViewGuardian?.(guardian.id)}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-2xl p-4 shadow-[var(--shadow-soft)] border border-[var(--color-border)] cursor-pointer mb-3"
    >
      <div className="grid grid-cols-[auto_1fr_1fr_auto_auto_1fr_1fr_auto_auto] gap-4 items-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center flex-shrink-0">
          <UserCheck className="w-6 h-6 text-white" />
        </div>

        <div className="min-w-0">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">National ID</div>
          <div className="text-sm font-medium text-[var(--color-text-primary)] truncate">{guardian.nationalId || "—"}</div>
        </div>

        <div className="min-w-0">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Name</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{guardian.name || "—"}</div>
        </div>

        <div className="text-center">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Counts</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">{guardian.counts}</div>
        </div>

        <div className="text-center hidden md:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Revised</div>
          <div className="text-sm text-[var(--color-text-secondary)]">{guardian.revised}/{guardian.counts}</div>
        </div>

        <div className="min-w-0 hidden lg:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Email</div>
          <div className="text-sm text-[var(--color-text-secondary)] truncate">{guardian.email || "—"}</div>
        </div>

        <div className="min-w-0 hidden xl:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Phone</div>
          <div className="text-sm text-[var(--color-text-secondary)] truncate">{guardian.phoneNumber || "—"}</div>
        </div>

        <div className="min-w-0 hidden 2xl:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Created At</div>
          <div className="text-sm text-[var(--color-text-secondary)] truncate">{formatDate(guardian.createdAt)}</div>
        </div>

        <div className="flex items-center justify-end">
          <span className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(guardian.status)}`}>
            {guardian.status}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export function GuardiansPage({ onViewGuardian }: GuardiansPageProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>("Active");
  const [viewType, setViewType] = useState<ViewType>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortType, setSortType] = useState<SortType>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const { data: apiFilters } = useFilterOptions("guardians");
  const filters = apiFilters && apiFilters.length ? apiFilters : fallbackFilters;

  useEffect(() => {
    if (!filters.includes(activeFilter)) {
      setActiveFilter(filters[0] ?? "Active");
    }
  }, [filters, activeFilter]);

  const queryParams = {
    search: searchQuery || undefined,
    status: activeFilter !== "Others" ? activeFilter : undefined,
  };

  const { data: apiGuardians, isLoading, isError, refetch } = useGuardians(queryParams);
  const normalized = apiGuardians?.data?.map(normalizeGuardian) ?? [];
  const source = normalized;
  const total = apiGuardians?.pagination?.total ?? source.length;

  const filteredGuardians = source.filter(guardian => {
    const matchesFilter = activeFilter === "Others" ? !["Active", "Verified", "Pending", "Inactive"].includes(guardian.status) : guardian.status === activeFilter;
    const matchesSearch = guardian.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          guardian.nationalId.includes(searchQuery) ||
                          guardian.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const sortedGuardians = [...filteredGuardians].sort((a, b) => {
    if (sortType === "createdAt") {
      return sortDirection === "asc" ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortType === "counts") {
      return sortDirection === "asc" ? a.counts - b.counts : b.counts - a.counts;
    } else if (sortType === "revised") {
      return sortDirection === "asc" ? a.revised - b.revised : b.revised - a.revised;
    } else if (sortType === "name") {
      return sortDirection === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    }
    return 0;
  });

  if (isLoading && source.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {isError && (
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] rounded-2xl p-4 flex items-center justify-between gap-3">
          <span>Unable to load guardians from the API.</span>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200"
          >
            Retry
          </button>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-[var(--color-text-secondary)] mb-2">
          Orphan Management
        </h2>
        <h1 className="text-[var(--color-text-primary)] mb-4">
          Guardians
        </h1>
        <p className="text-[var(--color-text-secondary)]">
          Manage and view all guardian records — <span className="text-[var(--color-success)] font-medium">{total} Total</span>
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search guardians by name, ID, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full bg-[var(--color-bg-card)] backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-success)] transition-all duration-200"
          />
        </div>

        <div className="hidden md:flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewType("cards")}
            className={`p-3 rounded-full transition-all duration-200 ${
              viewType === "cards"
                ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
            }`}
          >
            <Grid className="w-5 h-5" />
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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex items-center gap-3 flex-wrap"
      >
        {filters.map((filter) => (
          <FilterChip
            key={filter}
            label={filter}
            isActive={activeFilter === filter}
            onClick={() => setActiveFilter(filter)}
          />
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-6"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--color-text-secondary)]">Sort by:</span>
          <button
            onClick={() => setSortType("createdAt")}
            className={`px-4 py-2 rounded-full text-sm ${sortType === "createdAt" ? "bg-[var(--color-success)] text-white" : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}
          >
            Date
          </button>
          <button
            onClick={() => setSortType("counts")}
            className={`px-4 py-2 rounded-full text-sm ${sortType === "counts" ? "bg-[var(--color-success)] text-white" : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}
          >
            Counts
          </button>
          <button
            onClick={() => setSortType("revised")}
            className={`px-4 py-2 rounded-full text-sm ${sortType === "revised" ? "bg-[var(--color-success)] text-white" : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}
          >
            Revised
          </button>
          <button
            onClick={() => setSortType("name")}
            className={`px-4 py-2 rounded-full text-sm ${sortType === "name" ? "bg-[var(--color-success)] text-white" : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}
          >
            Name
          </button>
        </div>

        <button
          onClick={() => setSortDirection(sortDirection === "asc" ? "desc" : "asc")}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
        >
          {sortDirection === "asc" ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
          {sortDirection === "asc" ? "Ascending" : "Descending"}
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 ${
          viewType === "cards" ? "md:grid" : "md:hidden"
        }`}
      >
        {sortedGuardians.map((guardian, index) => (
          <GuardianCard key={guardian.id} guardian={guardian} index={index} onViewGuardian={onViewGuardian} />
        ))}
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`hidden md:block ${viewType === "list" ? "md:block" : "md:hidden"}`}
      >
        {sortedGuardians.map((guardian) => (
          <GuardianListItem key={guardian.id} guardian={guardian} onViewGuardian={onViewGuardian} />
        ))}
      </motion.div>
    </div>
  );
}

export default GuardiansPage;
