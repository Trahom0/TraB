import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Search, Grid, List, User, ArrowUp, ArrowDown, ChevronDown, Check } from "lucide-react";
import { useOrphans } from "../hooks/useOrphans";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import type { Orphan as OrphanApi } from "../types";
import { api } from "../services/api";
import { useToast } from "../context/ToastContext";

type FilterType = string;
type ViewType = "cards" | "list";
type SortType = "dateSignedUp" | "siblingCount" | "revisedCount" | "age";
type SortDirection = "asc" | "desc";
type SortState = { key: SortType; direction: SortDirection };
type HealthFilter = "All" | "Medical Needs" | "Healthy";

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
  sponsorName?: string;
  sponsorNickname?: string;
  sponsorDisplayName?: string;
  photoUrl?: string;
  city?: string;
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
  const sponsorName = (orphan as any).sponsorName ?? "";
  const sponsorNickname = (orphan as any).sponsorNickname ?? "";
  const sponsorDisplayName =
    sponsorNickname && sponsorName && sponsorNickname.toLowerCase() !== sponsorName.toLowerCase()
      ? `${sponsorNickname} (${sponsorName})`
      : sponsorNickname || sponsorName || "";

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
    sponsorName,
    sponsorNickname,
    sponsorDisplayName,
    photoUrl: (orphan as any).photoUrl ?? "",
    city: (orphan as any).city ?? "",
  };
};

const fallbackFilters: FilterType[] = ["All", "New", "Approved", "Incomplete", "Sponsored", "Others"];
const pageSizeOptions = [10, 25, 50, 100, 200, 500];
const healthFilterOptions: HealthFilter[] = ["All", "Medical Needs", "Healthy"];
const defaultSortDirections: Record<SortType, SortDirection> = {
  dateSignedUp: "asc",
  age: "asc",
  siblingCount: "desc",
  revisedCount: "desc",
};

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

function OrphanCard({
  orphan,
  index,
  onViewOrphan,
  isSelectMode,
  isSelected,
  onToggleSelect,
}: {
  orphan: Orphan;
  index: number;
  onViewOrphan?: (orphanId: string) => void;
  isSelectMode: boolean;
  isSelected: boolean;
  onToggleSelect: (orphanId: string) => void;
}) {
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
      onClick={() => (isSelectMode ? onToggleSelect(orphan.id) : onViewOrphan?.(orphan.id))}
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
            {orphan.status === "Sponsored" && orphan.sponsorDisplayName && (
              <p className="text-xs text-[var(--color-text-muted)]">
                Sponsor: <span className="text-[var(--color-text-secondary)]">{orphan.sponsorDisplayName}</span>
              </p>
            )}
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
        {isSelectMode && (
          <div
            className={`ml-2 w-6 h-6 rounded-full border flex items-center justify-center ${
              isSelected
                ? "bg-[var(--color-success)] border-[var(--color-success)] text-white"
                : "border-[var(--color-border)] text-transparent"
            }`}
          >
            <Check className="w-4 h-4" />
          </div>
        )}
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
        onClick={(event) => {
          event.stopPropagation();
          onViewOrphan?.(orphan.id);
        }}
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

function OrphanListItem({
  orphan,
  index,
  onViewOrphan,
  isSelectMode,
  isSelected,
  onToggleSelect,
}: {
  orphan: Orphan;
  index: number;
  onViewOrphan?: (orphanId: string) => void;
  isSelectMode: boolean;
  isSelected: boolean;
  onToggleSelect: (orphanId: string) => void;
}) {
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
      transition={{ duration: 0.3, delay: index * 0.03 }}
      whileHover={{ x: 4 }}
      onClick={() => (isSelectMode ? onToggleSelect(orphan.id) : onViewOrphan?.(orphan.id))}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-2xl p-4 shadow-[var(--shadow-soft)] border border-[var(--color-border)] cursor-pointer mb-3"
    >
      <div className="grid grid-cols-[auto_auto_1fr_1fr_auto_auto_auto_auto_auto_auto] gap-4 items-center">
        {/* Select */}
        <div className="flex items-center justify-center">
          {isSelectMode && (
            <div
              className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                isSelected
                  ? "bg-[var(--color-success)] border-[var(--color-success)] text-white"
                  : "border-[var(--color-border)] text-transparent"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
            </div>
          )}
        </div>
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
          {orphan.status === "Sponsored" && orphan.sponsorDisplayName && (
            <div className="text-xs text-[var(--color-text-muted)] truncate">
              Sponsor: <span className="text-[var(--color-text-secondary)]">{orphan.sponsorDisplayName}</span>
            </div>
          )}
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
          <button
            onClick={(event) => {
              event.stopPropagation();
              onViewOrphan?.(orphan.id);
            }}
            className="py-2 px-4 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200 whitespace-nowrap"
          >
            View
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function OrphansPage({ onViewOrphan }: OrphansPageProps) {
  const { showToast } = useToast();
  const [activeFilter, setActiveFilter] = useState<FilterType>("New");
  const [viewType, setViewType] = useState<ViewType>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [healthFilter, setHealthFilter] = useState<HealthFilter>("All");
  const [sorts, setSorts] = useState<SortState[]>([
    { key: "dateSignedUp", direction: defaultSortDirections.dateSignedUp },
  ]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  const { data: apiFilters } = useFilterOptions("orphans");
  const filters = apiFilters && apiFilters.length ? apiFilters : fallbackFilters;
  const resolvedFilters = Array.from(new Set(["All", ...filters]));

  useEffect(() => {
    if (!resolvedFilters.includes(activeFilter)) {
      setActiveFilter(resolvedFilters[0] ?? "All");
    }
  }, [resolvedFilters, activeFilter]);

  useEffect(() => {
    setPage(1);
  }, [activeFilter, healthFilter, debouncedSearchQuery, pageSize, sorts]);

  useEffect(() => {
    if (!isSelectMode && selectedIds.length > 0) {
      setSelectedIds([]);
    }
  }, [isSelectMode, selectedIds.length]);

  const getSortDirection = (key: SortType) => sorts.find((sort) => sort.key === key)?.direction;

  const toggleSort = (key: SortType) => {
    setSorts((current) => {
      const existingIndex = current.findIndex((sort) => sort.key === key);
      const defaultDirection = defaultSortDirections[key];
      if (existingIndex === -1) {
        return [{ key, direction: defaultDirection }, ...current];
      }

      const existing = current[existingIndex];
      const nextDirection: SortDirection = existing.direction === "asc" ? "desc" : "asc";
      const withoutExisting = current.filter((sort) => sort.key !== key);

      if (existing.direction === defaultDirection) {
        return [{ key, direction: nextDirection }, ...withoutExisting];
      }

      return withoutExisting;
    });
  };

  const sortBy = sorts.length ? sorts.map((sort) => sort.key).join(",") : undefined;
  const sortOrder = sorts.length ? sorts.map((sort) => sort.direction).join(",") : undefined;

  const queryParams = {
    search: debouncedSearchQuery || undefined,
    status: activeFilter && activeFilter !== "All" ? activeFilter : undefined,
    medicalNeed: healthFilter === "Medical Needs" ? 1 : healthFilter === "Healthy" ? 0 : undefined,
    page,
    limit: pageSize,
    sortBy,
    sortOrder,
  };

  const { data: apiOrphans, isLoading, isError, refetch } = useOrphans(queryParams);
  const normalizedOrphans = apiOrphans?.data?.map(normalizeOrphan) ?? [];
  const orphansSource = normalizedOrphans;
  const totalOrphans = apiOrphans?.pagination?.total ?? normalizedOrphans.length;
  const totalPages = apiOrphans?.pagination?.totalPages ?? 1;
  const startIndex = totalOrphans === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, totalOrphans);

  const filteredOrphans = orphansSource;

  const sortedOrphans = filteredOrphans;

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const pageIds = useMemo(() => sortedOrphans.map((orphan) => orphan.id), [sortedOrphans]);
  const isPageFullySelected = pageIds.length > 0 && pageIds.every((id) => selectedIdSet.has(id));

  const toggleSelect = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  };

  const toggleSelectPage = () => {
    setSelectedIds((current) => {
      if (pageIds.length === 0) return current;
      if (isPageFullySelected) {
        return current.filter((id) => !pageIds.includes(id));
      }
      const merged = new Set([...current, ...pageIds]);
      return Array.from(merged);
    });
  };

  const handleExport = async () => {
    if (selectedIds.length === 0) {
      showToast?.("Select at least one orphan to export.", "error");
      return;
    }
    try {
      setIsExporting(true);
      const csv = await api.exportOrphans(selectedIds);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `orphans-export-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast?.(`Exported ${selectedIds.length} orphans.`, "success");
    } catch (error) {
      showToast?.("Unable to export orphans. Please try again.", "error");
    } finally {
      setIsExporting(false);
    }
  };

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
            placeholder="Search orphans by name, code, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full bg-[var(--color-bg-card)] backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-success)] transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--color-text-muted)]">Show</span>
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="appearance-none px-4 pr-10 py-2 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-success)]"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[var(--color-text-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
            <span>
              {totalOrphans === 0 ? "0" : `${startIndex}-${endIndex}`} of {totalOrphans}
            </span>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className={`px-3 py-1.5 rounded-full border text-xs ${
                page <= 1
                  ? "border-[var(--color-border)] text-[var(--color-text-muted)]"
                  : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)] hover:text-[var(--color-success)]"
              }`}
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className={`px-3 py-1.5 rounded-full border text-xs ${
                page >= totalPages
                  ? "border-[var(--color-border)] text-[var(--color-text-muted)]"
                  : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)] hover:text-[var(--color-success)]"
              }`}
            >
              Next
            </button>
          </div>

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

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsSelectMode((current) => !current)}
            className={`px-4 py-2 rounded-full transition-all duration-200 text-sm font-medium ${
              isSelectMode
                ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
            }`}
          >
            {isSelectMode ? "Cancel Select" : "Select"}
          </motion.button>
        </div>
      </motion.div>

      {isSelectMode && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-wrap items-center gap-3 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl px-4 py-3"
        >
          <span className="text-sm text-[var(--color-text-secondary)]">
            Selected <span className="font-semibold text-[var(--color-text-primary)]">{selectedIds.length}</span>
          </span>
          <button
            onClick={toggleSelectPage}
            className="px-4 py-2 rounded-full border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] hover:border-[var(--color-success)] hover:text-[var(--color-success)] transition-all duration-200"
          >
            {isPageFullySelected ? "Unselect Page" : "Select Page"}
          </button>
          <button
            onClick={() => setSelectedIds([])}
            className="px-4 py-2 rounded-full border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] hover:border-[var(--color-warning)] hover:text-[var(--color-warning)] transition-all duration-200"
          >
            Clear
          </button>
          <button
            onClick={handleExport}
            disabled={selectedIds.length === 0 || isExporting}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              selectedIds.length === 0 || isExporting
                ? "bg-[var(--color-bg-secondary)] text-[var(--color-text-muted)]"
                : "bg-[var(--color-success)] text-white hover:shadow-[var(--shadow-card)]"
            }`}
          >
            {isExporting ? "Exporting..." : "Export Selected"}
          </button>
        </motion.div>
      )}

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
          {resolvedFilters.map((filter) => (
            <FilterChip
              key={filter}
              label={filter}
              isActive={activeFilter === filter}
              onClick={() => setActiveFilter((current) => (current === filter ? "All" : filter))}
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
            onClick={() => toggleSort("dateSignedUp")}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              getSortDirection("dateSignedUp")
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Date Signed Up</span>
            {getSortDirection("dateSignedUp") && (
              getSortDirection("dateSignedUp") === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => toggleSort("siblingCount")}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              getSortDirection("siblingCount")
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Sibling Count</span>
            {getSortDirection("siblingCount") && (
              getSortDirection("siblingCount") === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => toggleSort("revisedCount")}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              getSortDirection("revisedCount")
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Revised Count</span>
            {getSortDirection("revisedCount") && (
              getSortDirection("revisedCount") === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => toggleSort("age")}
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              getSortDirection("age")
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Age</span>
            {getSortDirection("age") && (
              getSortDirection("age") === "desc" ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() =>
              setHealthFilter((current) => {
                const index = healthFilterOptions.indexOf(current);
                return healthFilterOptions[(index + 1) % healthFilterOptions.length];
              })
            }
            className={`px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
              healthFilter !== "All"
                ? "bg-[#e1a226] text-white shadow-[var(--shadow-card)]"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
            }`}
          >
            <span className="text-xs font-medium">Health: {healthFilter}</span>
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
        Showing <span className="font-semibold text-[var(--color-text-primary)]">{filteredOrphans.length}</span> {activeFilter === "All" ? "orphans" : `${activeFilter.toLowerCase()} orphan${filteredOrphans.length !== 1 ? "s" : ""}`}
      </motion.div>

      {/* Orphans Grid/List */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${
          viewType === "cards" ? "md:grid" : "md:hidden"
        }`}
      >
          {sortedOrphans.map((orphan, index) => (
            <OrphanCard
              key={orphan.id}
              orphan={orphan}
              index={index}
              onViewOrphan={onViewOrphan}
              isSelectMode={isSelectMode}
              isSelected={selectedIdSet.has(orphan.id)}
              onToggleSelect={toggleSelect}
            />
          ))}
      </div>
      <div className={`hidden md:block ${viewType === "list" ? "md:block" : "md:hidden"}`}>
        <div className="overflow-x-auto">
          <div className="min-w-[720px] space-y-3">
            {sortedOrphans.map((orphan, index) => (
              <OrphanListItem
                key={orphan.id}
                orphan={orphan}
                index={index}
                onViewOrphan={onViewOrphan}
                isSelectMode={isSelectMode}
                isSelected={selectedIdSet.has(orphan.id)}
                onToggleSelect={toggleSelect}
              />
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
