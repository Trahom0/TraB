import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Search, Grid, List, User, MapPin, Calendar, Heart, ArrowUp, ArrowDown, Users as UsersIcon } from "lucide-react";
import { useOrphans } from "../hooks/useOrphans";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import type { Orphan as OrphanApi } from "../types";

type FilterType = string;
type ViewType = "cards" | "list";
type SortType = "dateSignedUp" | "siblingCount" | "revisedCount" | "age";
type SortDirection = "asc" | "desc";

interface Orphan {
  id: string;
  code: string;
  name: string;
  orphanType: string;
  age: number;
  siblingCount: number;
  revisedCount: number;
  dateSignedUp: string;
  status: FilterType;
  photoUrl?: string;
}

interface OrphansPageProps {
  onViewOrphan?: (orphanId: string) => void;
}

const normalizeOrphan = (orphan: OrphanApi): Orphan => {
  const statusMap: Record<string, FilterType> = {
    active: "Sponsored",
    pending: "New",
    inactive: "Incomplete",
    approved: "Approved",
  };

  const normalizedStatus = statusMap[String((orphan as any).sponsorshipStatus || orphan.status || "").toLowerCase()] || "Others";

  return {
    id: orphan.id,
    code: (orphan as any).code ?? orphan.id,
    name: orphan.name,
    orphanType: (orphan as any).orphanType ?? orphan.educationLevel ?? "",
    age: orphan.age ?? 0,
    siblingCount: (orphan as any).siblingCount ?? 0,
    revisedCount: (orphan as any).revisedCount ?? 0,
    dateSignedUp: (orphan as any).dateSignedUp ?? orphan.enrollmentDate ?? "",
    status: normalizedStatus,
    photoUrl: (orphan as any).photoUrl ?? "",
  };
};

const fallbackFilters: FilterType[] = ["New", "Approved", "Incomplete", "Sponsored", "Others"];

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const getDateValue = (value?: string) => {
  if (!value) return 0;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
};

function FilterChip({ label, isActive, onClick }: { label: FilterType; isActive: boolean; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 15 }}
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

function OrphanCard({ orphan, index, onViewOrphan }: { orphan: Orphan; index: number; onViewOrphan?: (orphanId: string) => void }) {
  const getStatusColor = (status: FilterType) => {
    switch (status) {
      case "Approved": return "bg-green-500/10 text-green-600";
      case "Sponsored": return "bg-[var(--color-success)]/10 text-[var(--color-success)]";
      case "New": return "bg-blue-500/10 text-blue-600";
      case "Incomplete": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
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
      onClick={() => onViewOrphan?.(orphan.id)}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)] hover:shadow-[var(--shadow-glass)] cursor-pointer transition-shadow duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center"
          >
            <User className="w-7 h-7 text-white" />
          </div>
          <div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">{orphan.name}</h4>
            <p className="text-xs text-[var(--color-text-muted)]">{orphan.code}</p>
          </div>
        </div>
        <motion.span 
          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(orphan.status)}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.05 + 0.2, duration: 0.3 }}
        >
          {orphan.status}
        </motion.span>
      </div>

      <div className="space-y-2.5 mb-4">
        <div 
          className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between"
        >
          <span className="text-xs text-[var(--color-text-muted)]">Orphan Type</span>
          <span className="text-sm font-medium text-[var(--color-text-primary)]">{orphan.orphanType}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div 
            className="bg-[var(--color-bg-secondary)] rounded-xl p-3"
          >
            <div className="text-xs text-[var(--color-text-muted)] mb-1">Age</div>
            <div className="font-semibold text-[var(--color-text-primary)]">{orphan.age} years</div>
          </div>
          <div 
            className="bg-[var(--color-bg-secondary)] rounded-xl p-3"
          >
            <div className="text-xs text-[var(--color-text-muted)] mb-1">Siblings</div>
            <div className="font-semibold text-[var(--color-text-primary)]">{orphan.siblingCount}</div>
          </div>
        </div>
        <div 
          className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between"
        >
          <span className="text-xs text-[var(--color-text-muted)]">Revised</span>
          <span className="text-sm font-medium text-[var(--color-text-primary)]">{orphan.revisedCount} of {orphan.siblingCount}</span>
        </div>
        <div 
          className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between"
        >
          <span className="text-xs text-[var(--color-text-muted)]">Signed Up</span>
          <span className="text-sm font-medium text-[var(--color-text-primary)]">{formatDate(orphan.dateSignedUp)}</span>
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

function OrphanListItem({ orphan, onViewOrphan }: { orphan: Orphan; onViewOrphan?: (orphanId: string) => void }) {
  const getStatusColor = (status: FilterType) => {
    switch (status) {
      case "Approved": return "bg-green-500/10 text-green-600";
      case "Sponsored": return "bg-[var(--color-success)]/10 text-[var(--color-success)]";
      case "New": return "bg-blue-500/10 text-blue-600";
      case "Incomplete": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ x: 4 }}
      onClick={() => onViewOrphan?.(orphan.id)}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-2xl p-4 shadow-[var(--shadow-soft)] border border-[var(--color-border)] cursor-pointer mb-3"
    >
      <div className="grid grid-cols-[auto_1fr_1fr_auto_auto_auto_auto_auto_auto] gap-4 items-center">
        {/* Photo */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center flex-shrink-0">
          <User className="w-6 h-6 text-white" />
        </div>

        {/* Code */}
        <div className="min-w-0">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Code</div>
          <div className="text-sm font-medium text-[var(--color-text-primary)] truncate">{orphan.code}</div>
        </div>

        {/* Name */}
        <div className="min-w-0">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Name</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{orphan.name}</div>
        </div>

        {/* Orphan Type */}
        <div className="min-w-0 hidden lg:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Type</div>
          <div className="text-sm text-[var(--color-text-secondary)] truncate">{orphan.orphanType}</div>
        </div>

        {/* Age */}
        <div className="text-center">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Age</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">{orphan.age}</div>
        </div>

        {/* Count */}
        <div className="text-center hidden md:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Count</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">{orphan.siblingCount}</div>
        </div>

        {/* Revised */}
        <div className="min-w-0 hidden xl:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Revised</div>
          <div className="text-sm text-[var(--color-text-secondary)] truncate">{orphan.revisedCount}/{orphan.siblingCount}</div>
        </div>

        {/* Date Signed Up */}
        <div className="min-w-0 hidden 2xl:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Signed Up</div>
          <div className="text-sm text-[var(--color-text-secondary)] truncate">{formatDate(orphan.dateSignedUp)}</div>
        </div>

        {/* Status & Action */}
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(orphan.status)}`}>
            {orphan.status}
          </span>
          <button className="py-2 px-4 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200 whitespace-nowrap">
            View
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function OrphansPage({ onViewOrphan }: OrphansPageProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>("New");
  const [viewType, setViewType] = useState<ViewType>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortType, setSortType] = useState<SortType>("dateSignedUp");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const { data: apiFilters } = useFilterOptions("orphans");
  const filters = apiFilters && apiFilters.length ? apiFilters : fallbackFilters;

  useEffect(() => {
    if (!filters.includes(activeFilter)) {
      setActiveFilter(filters[0] ?? "New");
    }
  }, [filters, activeFilter]);

  const queryParams = {
    search: searchQuery || undefined,
    status: activeFilter !== "Others" ? activeFilter : undefined,
  };

  const { data: apiOrphans, isLoading, isError, refetch } = useOrphans(queryParams);
  const normalizedOrphans = apiOrphans?.data?.map(normalizeOrphan) ?? [];
  const orphansSource = normalizedOrphans;
  const totalOrphans = apiOrphans?.pagination?.total ?? normalizedOrphans.length;

  const filteredOrphans = orphansSource.filter(orphan => {
    const matchesFilter = activeFilter === "Others" ? !["New", "Approved", "Incomplete", "Sponsored"].includes(orphan.status) : orphan.status === activeFilter;
    const matchesSearch = orphan.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          orphan.orphanType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const sortedOrphans = [...filteredOrphans].sort((a, b) => {
    if (sortType === "dateSignedUp") {
      return sortDirection === "asc" ? getDateValue(a.dateSignedUp) - getDateValue(b.dateSignedUp) : getDateValue(b.dateSignedUp) - getDateValue(a.dateSignedUp);
    } else if (sortType === "siblingCount") {
      return sortDirection === "asc" ? a.siblingCount - b.siblingCount : b.siblingCount - a.siblingCount;
    } else if (sortType === "revisedCount") {
      return sortDirection === "asc" ? a.revisedCount - b.revisedCount : b.revisedCount - a.revisedCount;
    } else if (sortType === "age") {
      return sortDirection === "asc" ? a.age - b.age : b.age - a.age;
    }
    return 0;
  });

  if (isLoading && orphansSource.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {isError && (
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] rounded-2xl p-4 flex items-center justify-between gap-3">
          <span>Unable to load orphans from the API.</span>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200"
          >
            Retry
          </button>
        </div>
      )}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-[var(--color-text-secondary)] mb-2">
          Orphan Management
        </h2>
        <h1 className="text-[var(--color-text-primary)] mb-4">
          Orphans
        </h1>
        <p className="text-[var(--color-text-secondary)]">
          Manage and view all orphan records — <span className="text-[var(--color-success)] font-medium">{totalOrphans} Total</span>
        </p>
      </motion.div>

      {/* Search & View Toggle */}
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
            placeholder="Search orphans by name or location..."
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

      {/* Horizontal Filters & Sort Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="space-y-3"
      >
        {/* Status Filters */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {filters.map((filter) => (
            <FilterChip
              key={filter}
              label={filter}
              isActive={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            />
          ))}
        </div>

        {/* Sort Buttons */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide items-center"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <span className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wider flex-shrink-0">Sort by:</span>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (sortType === "dateSignedUp") {
                setSortDirection(sortDirection === "asc" ? "desc" : "asc");
              } else {
                setSortType("dateSignedUp");
                setSortDirection("asc");
              }
            }}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              sortType === "dateSignedUp"
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Date Signed Up</span>
            {sortType === "dateSignedUp" && (
              sortDirection === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (sortType === "siblingCount") {
                setSortDirection(sortDirection === "asc" ? "desc" : "asc");
              } else {
                setSortType("siblingCount");
                setSortDirection("desc");
              }
            }}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              sortType === "siblingCount"
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Sibling Count</span>
            {sortType === "siblingCount" && (
              sortDirection === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (sortType === "revisedCount") {
                setSortDirection(sortDirection === "asc" ? "desc" : "asc");
              } else {
                setSortType("revisedCount");
                setSortDirection("desc");
              }
            }}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              sortType === "revisedCount"
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Revised Count</span>
            {sortType === "revisedCount" && (
              sortDirection === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (sortType === "age") {
                setSortDirection(sortDirection === "asc" ? "desc" : "asc");
              } else {
                setSortType("age");
                setSortDirection("desc");
              }
            }}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              sortType === "age"
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Age</span>
            {sortType === "age" && (
              sortDirection === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Results Count */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="text-sm text-[var(--color-text-secondary)]"
      >
        Showing <span className="font-semibold text-[var(--color-text-primary)]">{filteredOrphans.length}</span> {activeFilter.toLowerCase()} orphan{filteredOrphans.length !== 1 ? 's' : ''}
      </motion.div>

      {/* Orphans Grid/List */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${
          viewType === "cards" ? "md:grid" : "md:hidden"
        }`}
      >
          {sortedOrphans.map((orphan, index) => (
            <OrphanCard key={orphan.id} orphan={orphan} index={index} onViewOrphan={onViewOrphan} />
          ))}
      </div>
      <div className={`hidden md:block ${viewType === "list" ? "md:block" : "md:hidden"}`}>
        <div className="overflow-x-auto">
          <div className="min-w-[720px] space-y-3">
            {sortedOrphans.map((orphan) => (
              <OrphanListItem key={orphan.id} orphan={orphan} onViewOrphan={onViewOrphan} />
            ))}
          </div>
        </div>
      </div>

      {filteredOrphans.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <p className="text-[var(--color-text-secondary)]">No orphans found matching your criteria</p>
        </motion.div>
      )}
    </div>
  );
}
