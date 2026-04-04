import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Search, DollarSign, ArrowUpDown, Filter } from "lucide-react";
import { useTransactions, useUpdateTransaction, useUploadTransactionProof } from "../hooks/useTransactions";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import type { Transaction as TransactionApi } from "../types";

type StatusType = string;
type SortType = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";

interface Transaction {
  id: string;
  sponsorName: string;
  orphanName?: string;
  amount: number;
  currency?: string;
  date: string;
  type: string;
  status: StatusType;
  paymentMethod?: string;
  deliveryProofUrl?: string | null;
}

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

const getStatusColor = (status: StatusType) => {
  switch (status) {
    case "Completed": return "bg-green-500/10 text-green-600";
    case "Pending": return "bg-blue-500/10 text-blue-600";
    case "Failed": return "bg-red-500/10 text-red-600";
    case "Refunded": return "bg-purple-500/10 text-purple-600";
    default: return "bg-gray-500/10 text-gray-600";
  }
};

const normalizeTransaction = (t: TransactionApi): Transaction => {
  const statusMap: Record<string, StatusType> = {
    completed: "Completed",
    pending: "Pending",
    failed: "Failed",
    refunded: "Refunded",
  };

  return {
    id: t.id,
    sponsorName: formatSponsorName((t as any).sponsorName, (t as any).sponsorNickname),
    orphanName: (t as any).orphanName ?? undefined,
    amount: t.amount,
    currency: (t as any).currency ?? "USD",
    date: t.date ?? "",
    type: (t as any).type ?? "",
    status: statusMap[String(t.status || "").toLowerCase()] || "Completed",
    paymentMethod: (t as any).method ?? (t as any).paymentMethod,
    deliveryProofUrl: (t as any).deliveryProofUrl ?? null,
  };
};

export function TransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [sort, setSort] = useState<SortType>("date-desc");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const { data: apiFilters } = useFilterOptions("transactions");
  const filters = apiFilters && apiFilters.length ? ["All", ...apiFilters.filter((f) => f !== "All")] : ["All", "Completed", "Pending", "Failed", "Refunded"];

  useEffect(() => {
    if (!filters.includes(statusFilter)) {
      setStatusFilter(filters[0] ?? "All");
    }
  }, [filters, statusFilter]);

  const queryParams = {
    search: debouncedSearchQuery || undefined,
    status: statusFilter !== "All" ? statusFilter : undefined,
    sortBy: sort.startsWith("date") ? "date" : "amount",
    sortOrder: sort.endsWith("asc") ? "asc" : "desc",
  };

  const { data: apiTransactions, isLoading, isError, refetch } = useTransactions(queryParams);
  const updateTransaction = useUpdateTransaction();
  const uploadProof = useUploadTransactionProof();
  const normalized = apiTransactions?.data?.map(normalizeTransaction) ?? [];
  const source = normalized;
  const total = apiTransactions?.pagination?.total ?? source.length;

  const filtered = source
    .filter((txn) => {
      const matchesStatus = statusFilter === "All" || txn.status === statusFilter;
      const query = debouncedSearchQuery.trim().toLowerCase();
      const matchesSearch =
        !query
          ? true
          : (
              txn.sponsorName.toLowerCase().includes(query) ||
              (txn.orphanName || "").toLowerCase().includes(query) ||
              txn.id.toLowerCase().includes(query)
            );
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (sort === "date-desc") return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sort === "date-asc") return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sort === "amount-desc") return (b.amount || 0) - (a.amount || 0);
      if (sort === "amount-asc") return (a.amount || 0) - (b.amount || 0);
      return 0;
    });

  const handleStatusUpdate = async (id: string, status: "completed" | "canceled") => {
    await updateTransaction.mutateAsync({ id, data: { status } as any });
  };

  const handleUploadProof = async (id: string, file?: File | null) => {
    if (!file) return;
    try {
      setUploadingId(id);
      await uploadProof.mutateAsync({ id, file });
    } finally {
      setUploadingId(null);
    }
  };

  if (isLoading && source.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {isError && (
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] rounded-2xl p-4 flex items-center justify-between gap-3">
          <span>Unable to load transactions from the API.</span>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200"
          >
            Retry
          </button>
        </div>
      )}

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h2 className="text-[var(--color-text-secondary)] mb-2">Financials</h2>
        <h1 className="text-[var(--color-text-primary)] mb-1">Transactions</h1>
        <p className="text-[var(--color-text-secondary)]">Total records: <span className="text-[var(--color-success)] font-medium">{total}</span></p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1 max-w-xl w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search by sponsor, orphan, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full bg-[var(--color-bg-card)] backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-success)] transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          {(filters as StatusType[]).map((status) => (
            <motion.button
              key={status}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setStatusFilter((current) => (current === status ? "All" : status))}
              className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                statusFilter === status
                  ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-card)]"
                  : "bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]"
              }`}
            >
              {status}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSort(sort === "date-desc" ? "date-asc" : "date-desc")}
            className="px-4 py-2 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] flex items-center gap-2"
          >
            <ArrowUpDown className="w-4 h-4" />
            Date
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSort(sort === "amount-desc" ? "amount-asc" : "amount-desc")}
            className="px-4 py-2 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] flex items-center gap-2"
          >
            <DollarSign className="w-4 h-4" />
            Amount
          </motion.button>
        </div>
      </motion.div>

      <div className="space-y-3">
        {filtered.map((txn) => {
          const inputId = `proof-${txn.id}`;
          const isPending = txn.status === "Pending";
          const isCompleted = txn.status === "Completed";
          const showUpload = isCompleted && !txn.deliveryProofUrl;

          return (
            <motion.div
              key={txn.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-[var(--color-bg-card)] rounded-2xl p-4 sm:p-5 border border-[var(--color-border)]"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[auto_minmax(0,2fr)_minmax(90px,120px)_minmax(120px,150px)_minmax(110px,140px)_minmax(90px,120px)_minmax(220px,1fr)] sm:items-center sm:gap-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-border)] flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-[var(--color-success)]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">Sponsor</div>
                  <div className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{txn.sponsorName}</div>
                  {txn.orphanName && <div className="text-xs text-[var(--color-text-muted)] truncate">{txn.orphanName}</div>}
                </div>
                <div className="min-w-0 text-left sm:text-center">
                  <div className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">Type</div>
                  <div className="text-sm font-medium text-[var(--color-text-secondary)] truncate">{txn.type || "payment"}</div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">Amount</div>
                  <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {txn.currency ? `${txn.currency} ${txn.amount}` : `$${txn.amount}`}
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">Date</div>
                  <div className="text-sm text-[var(--color-text-secondary)]">{formatDate(txn.date)}</div>
                </div>
                <div className="flex items-center sm:justify-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(txn.status)}`}>{txn.status}</span>
                </div>
                <div className="flex flex-wrap items-center justify-start sm:justify-end gap-2">
                  {isPending && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(txn.id, "completed")}
                        className="h-8 px-4 rounded-full text-xs font-semibold bg-[var(--color-success)] text-white hover:shadow-[var(--shadow-soft)] hover:-translate-y-0.5 active:translate-y-0 transition-all"
                      >
                        Deliver
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(txn.id, "canceled")}
                        className="h-8 px-4 rounded-full text-xs font-semibold bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition-all"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {showUpload && (
                    <>
                      <label
                        htmlFor={inputId}
                        className="h-8 px-4 inline-flex items-center rounded-full text-xs font-semibold bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:border-[var(--color-success)] hover:text-[var(--color-success)] transition-all cursor-pointer"
                      >
                        {uploadingId === txn.id ? "Uploading..." : "Upload Proof"}
                      </label>
                      <input
                        id={inputId}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadProof(txn.id, e.target.files?.[0])}
                        disabled={uploadingId === txn.id}
                      />
                    </>
                  )}
                  {txn.deliveryProofUrl && (
                    <a
                      href={txn.deliveryProofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 px-4 inline-flex items-center rounded-full text-xs font-semibold bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:border-[var(--color-success)] hover:text-[var(--color-success)] transition-all"
                    >
                      View Proof
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
            <Filter className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <p className="text-[var(--color-text-secondary)]">No transactions found</p>
        </motion.div>
      )}
    </div>
  );
}
