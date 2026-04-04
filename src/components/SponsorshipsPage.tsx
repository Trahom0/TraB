import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Search, Grid3x3, List, UserPlus, Heart, ArrowUp, ArrowDown, Wallet, X } from "lucide-react";
import { useSponsorships } from "../hooks/useSponsorships";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { usePaymentMethods } from "../hooks/usePaymentMethods";
import { useCreateTransaction } from "../hooks/useTransactions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import { CreateSponsorshipModal } from "./SponsorshipModals";
import type { Sponsorship as SponsorshipApi } from "../types";

type FilterType = string;
type ViewType = "card" | "list";
type SortType = "startDate" | "monthlyAmount" | "createdAt";
type SortDirection = "asc" | "desc";

type SponsorshipStatus = "Active" | "Pending" | "Completed" | "Cancelled";

interface Sponsorship {
  id: string;
  sponsorName: string;
  sponsorNickname?: string;
  sponsorDisplayName: string;
  orphanName: string;
  monthlyAmount: string;
  monthlyAmountValue: number;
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

const formatSponsorName = (name?: string, nickname?: string) => {
  const safeName = (name ?? "").trim();
  const safeNick = (nickname ?? "").trim();
  if (safeNick && safeName && safeNick.toLowerCase() !== safeName.toLowerCase()) {
    return `${safeNick} (${safeName})`;
  }
  return safeNick || safeName || "—";
};

const normalizeSponsorship = (s: SponsorshipApi): Sponsorship => {
  const statusMap: Record<string, SponsorshipStatus> = {
    active: "Active",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  const sponsorName = (s as any).sponsorName ?? "";
  const sponsorNickname = (s as any).sponsorNickname ?? "";
  const sponsorDisplayName = (s as any).sponsorDisplayName
    ?? formatSponsorName(sponsorName, sponsorNickname);

  return {
    id: s.id,
    sponsorName,
    sponsorNickname,
    sponsorDisplayName,
    orphanName: (s as any).orphanName ?? "",
    monthlyAmount: (s as any).monthlyAmount ? `$${(s as any).monthlyAmount}` : "",
    monthlyAmountValue: Number((s as any).monthlyAmount ?? 0),
    totalDonated: (s as any).totalPaid ? `$${(s as any).totalPaid}` : "",
    startDate: s.startDate ?? (s as any).createdAt ?? "",
    status: statusMap[String(s.status || "").toLowerCase()] || "Pending",
    nextPayment: (s as any).nextPayment,
  };
};

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const formatMonthValue = (month: number) => String(month).padStart(2, "0");

function CreatePaymentModal({
  sponsorship,
  onClose,
}: {
  sponsorship: Sponsorship;
  onClose: () => void;
}) {
  const { data: paymentMethods } = usePaymentMethods();
  const createTransaction = useCreateTransaction();

  const today = new Date();
  const [amount, setAmount] = useState<number>(sponsorship.monthlyAmountValue || 0);
  const [month, setMonth] = useState<number>(today.getMonth() + 1);
  const [year, setYear] = useState<number>(today.getFullYear());
  const [paymentMethodId, setPaymentMethodId] = useState<string>(paymentMethods?.[0]?.id || "");
  const [paymentMode, setPaymentMode] = useState<"single" | "multiple">("single");
  const [error, setError] = useState<string>("");

  const years = useMemo(() => {
    const current = today.getFullYear();
    return Array.from({ length: 6 }, (_, i) => current - 2 + i);
  }, [today]);

  useEffect(() => {
    if (!paymentMethodId && paymentMethods && paymentMethods.length) {
      setPaymentMethodId(paymentMethods[0].id);
    }
  }, [paymentMethods, paymentMethodId]);

  const handleSubmit = async () => {
    if (!amount || amount <= 0) {
      setError("Amount is required.");
      return;
    }
    if (!paymentMethodId) {
      setError("Payment method is required.");
      return;
    }

    setError("");

    try {
      const period = `${year}-${formatMonthValue(month)}-01`;
      await createTransaction.mutateAsync({
        amount,
        date: period,
        type: "payment",
        status: "completed",
        description: `Sponsorship payment for ${monthNames[month - 1]} ${year}`,
        sponsorshipId: sponsorship.id,
        paymentMethodId,
      } as any);
      if (paymentMode === "single") {
        onClose();
      } else {
        setError("");
      }
    } catch (err: any) {
      setError(err?.message || "Unable to record payment.");
    }
  };

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-6 relative">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 w-9 h-9 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--color-success)]/15 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-[var(--color-success)]" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">Record Payment</h3>
              <p className="text-sm text-[var(--color-text-secondary)]">{sponsorship.sponsorDisplayName} → {sponsorship.orphanName}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-[var(--color-bg-secondary)] p-1 rounded-full">
            <button
              type="button"
              onClick={() => setPaymentMode("single")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                paymentMode === "single"
                  ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-soft)]"
                  : "text-[var(--color-text-secondary)]"
              }`}
            >
              One Payment
            </button>
            <button
              type="button"
              onClick={() => setPaymentMode("multiple")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                paymentMode === "multiple"
                  ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-soft)]"
                  : "text-[var(--color-text-secondary)]"
              }`}
            >
              Multiple
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--color-text-secondary)]">Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full mt-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-4 py-3 text-[var(--color-text-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[var(--color-text-secondary)]">Month</label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full mt-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-4 py-3 text-[var(--color-text-primary)]"
              >
                {monthNames.map((label, idx) => (
                  <option key={label} value={idx + 1}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-[var(--color-text-secondary)]">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full mt-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-4 py-3 text-[var(--color-text-primary)]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm text-[var(--color-text-secondary)]">Payment Method</label>
            <select
              value={paymentMethodId}
              onChange={(e) => setPaymentMethodId(e.target.value)}
              className="w-full mt-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-4 py-3 text-[var(--color-text-primary)]"
            >
              {paymentMethods?.map((method) => (
                <option key={method.id} value={method.id}>{method.name}</option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)]"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-full bg-[var(--color-success)] text-white font-medium"
            disabled={createTransaction.isPending}
          >
            {createTransaction.isPending ? "Saving..." : "Pay"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function SponsorshipCard({
  sponsorship,
  index,
  onView,
  onPay,
}: {
  sponsorship: Sponsorship;
  index: number;
  onView: (id: string) => void;
  onPay?: (sponsorship: Sponsorship) => void;
}) {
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
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">{sponsorship.sponsorDisplayName}</div>
          <div className="text-xs text-[var(--color-text-muted)]">{sponsorship.orphanName}</div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(sponsorship.status)}`}>
            {sponsorship.status}
          </span>
          {sponsorship.status === "Active" && onPay && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPay(sponsorship);
              }}
              className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--color-success)] text-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
            >
              Pay
            </button>
          )}
        </div>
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
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [viewType, setViewType] = useState<ViewType>("list");
  const [sortType, setSortType] = useState<SortType>("startDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<Sponsorship | null>(null);
  const { data: apiFilters } = useFilterOptions("sponsorships");
  const filters = apiFilters && apiFilters.length ? ["All", ...apiFilters.filter((f) => f !== "All")] : fallbackFilters;

  useEffect(() => {
    if (!filters.includes(selectedFilter)) {
      setSelectedFilter(filters[0] ?? "All");
    }
  }, [filters, selectedFilter]);

  const queryParams = {
    search: debouncedSearchQuery || undefined,
    status: selectedFilter !== "All" ? selectedFilter : undefined,
    sortBy: sortType,
    sortOrder: sortDirection,
  };

  const { data: apiSponsorships, isLoading, isError, refetch } = useSponsorships(queryParams);
  const normalized = apiSponsorships?.data?.map(normalizeSponsorship) ?? [];
  const source = normalized;
  const total = apiSponsorships?.pagination?.total ?? source.length;

  const filtered = source.filter((s) => {
    const matchesFilter = selectedFilter === "All" || s.status === selectedFilter;
    const query = debouncedSearchQuery.trim().toLowerCase();
    const matchesSearch = !query
      ? true
      : (
          s.sponsorName.toLowerCase().includes(query) ||
          (s.sponsorNickname || "").toLowerCase().includes(query) ||
          s.sponsorDisplayName.toLowerCase().includes(query) ||
          s.orphanName.toLowerCase().includes(query)
        );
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

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <h2 className="text-[var(--color-text-secondary)] mb-2">Sponsorships</h2>
          <h1 className="text-[var(--color-text-primary)] mb-1">Active Sponsorships</h1>
          <p className="text-[var(--color-text-secondary)]">Total: <span className="text-[var(--color-success)] font-medium">{total}</span></p>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center gap-3"
        >
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Create Sponsorship</span>
            <span className="sm:hidden">Create</span>
          </motion.button>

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
              onClick={() => setSelectedFilter((current) => (current === filter ? "All" : filter))}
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

      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-6"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-[var(--color-text-secondary)]">Sort by:</span>
          <button
            onClick={() => setSortType("startDate")}
            className={`px-4 py-2 rounded-full text-sm ${
              sortType === "startDate"
                ? "bg-[var(--color-success)] text-white"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
            }`}
          >
            Start Date
          </button>
          <button
            onClick={() => setSortType("monthlyAmount")}
            className={`px-4 py-2 rounded-full text-sm ${
              sortType === "monthlyAmount"
                ? "bg-[var(--color-success)] text-white"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
            }`}
          >
            Monthly Amount
          </button>
          <button
            onClick={() => setSortType("createdAt")}
            className={`px-4 py-2 rounded-full text-sm ${
              sortType === "createdAt"
                ? "bg-[var(--color-success)] text-white"
                : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
            }`}
          >
            Created At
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

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${
          viewType === "card" ? "md:grid" : "md:hidden"
        }`}
      >
        {filtered.map((s, i) => (
          <SponsorshipCard
            key={s.id}
            sponsorship={s}
            index={i}
            onView={onViewSponsorship}
            onPay={(target) => setPaymentTarget(target)}
          />
        ))}
      </div>
      <div className={`hidden md:block ${viewType === "list" ? "md:block" : "md:hidden"}`}>
        <div className="space-y-3">
        {filtered.map((s, index) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
              className="bg-[var(--color-bg-card)] rounded-2xl p-4 border border-[var(--color-border)] cursor-pointer"
              onClick={() => onViewSponsorship(s.id)}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1fr)_minmax(220px,1fr)] sm:items-center">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-border)] flex items-center justify-center">
                  <Heart className="w-5 h-5 text-[var(--color-success)]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[var(--color-text-muted)]">Sponsor</div>
                  <div className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{s.sponsorDisplayName}</div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[var(--color-text-muted)]">Orphan</div>
                  <div className="text-sm text-[var(--color-text-secondary)] truncate">{s.orphanName}</div>
                </div>
                <div className="flex flex-wrap items-center justify-start sm:justify-end gap-3">
                  <div className="text-left sm:text-right">
                    <div className="text-xs text-[var(--color-text-muted)]">Monthly</div>
                    <div className="text-sm font-semibold text-[var(--color-text-primary)]">{s.monthlyAmount || "-"}</div>
                  </div>
                  <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                    s.status === "Active"
                      ? "bg-green-500/10 text-green-600"
                      : s.status === "Pending"
                        ? "bg-blue-500/10 text-blue-600"
                        : s.status === "Completed"
                          ? "bg-[var(--color-success)]/10 text-[var(--color-success)]"
                          : "bg-[var(--color-warning)]/10 text-[var(--color-warning)]"
                  }`}>{s.status}</span>
                  {s.status === "Active" && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPaymentTarget(s);
                      }}
                      className="px-4 py-2 rounded-full bg-[var(--color-success)] text-white text-xs font-semibold transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
                    >
                      Pay
                    </button>
                  )}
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

      {showCreateModal && (
        <CreateSponsorshipModal onClose={() => setShowCreateModal(false)} />
      )}

      {paymentTarget && (
        <CreatePaymentModal
          sponsorship={paymentTarget}
          onClose={() => setPaymentTarget(null)}
        />
      )}
    </div>
  );
}
