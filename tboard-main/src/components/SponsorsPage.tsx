import { motion, AnimatePresence } from "motion/react";
import { Search, Grid3x3, List, Heart, Mail, Phone, MapPin, DollarSign, Calendar, TrendingUp, Plus, UserPlus, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { CreateSponsorModal } from "./SponsorshipModals";
import { useSponsors } from "../hooks/useSponsors";
import { useFilterOptions } from "../hooks/useFilterOptions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import type { Sponsor as SponsorApi } from "../types";

type FilterType = string;
type ViewType = "card" | "list";

interface Sponsor {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  country: string;
  totalDonations: string;
  monthlyAmount: string;
  sponsorships: number;
  status: FilterType;
  joinedDate: string;
  lastDonation: string;
}

interface SponsorsPageProps {
  onViewSponsor: (sponsorId: string) => void;
}

const fallbackFilters: FilterType[] = ["All", "Active", "Pending", "Inactive"];

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const normalizeSponsor = (sponsor: SponsorApi): Sponsor => {
  const statusMap: Record<string, FilterType> = {
    active: "Active",
    pending: "Pending",
    inactive: "Inactive",
  };

  return {
    id: sponsor.id,
    name: sponsor.name,
    email: sponsor.email,
    phoneNumber: sponsor.phone ?? (sponsor as any).phoneNumber ?? "",
    country: sponsor.city ?? (sponsor as any).country ?? "",
    totalDonations: (sponsor as any).totalContributions ? `$${(sponsor as any).totalContributions}` : (sponsor as any).totalDonations ?? "",
    monthlyAmount: (sponsor as any).monthlyAmount ?? "",
    sponsorships: (sponsor as any).activeSponsorships ?? 0,
    status: statusMap[String(sponsor.status || "").toLowerCase()] || "All",
    joinedDate: sponsor.joinDate ?? (sponsor as any).createdAt ?? "",
    lastDonation: (sponsor as any).lastDonation ?? "",
  };
};

function SponsorCard({ sponsor, index, onViewSponsor }: { sponsor: Sponsor; index: number; onViewSponsor: (sponsorId: string) => void }) {
  const getStatusColor = (status: FilterType) => {
    switch (status) {
      case "Active": return "bg-green-500/10 text-green-600";
      case "Pending": return "bg-blue-500/10 text-blue-600";
      case "Inactive": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: "easeOut" }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)] hover:shadow-[var(--shadow-glass)] cursor-pointer transition-shadow duration-300"
      onClick={() => onViewSponsor(sponsor.id)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-success)]/15 border border-[var(--color-border)] flex items-center justify-center">
            <UserPlus className="w-7 h-7 text-[var(--color-success)]" />
          </div>
          <div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">{sponsor.name}</h4>
            <p className="text-xs text-[var(--color-text-muted)]">{sponsor.id}</p>
          </div>
        </div>
        <motion.span
          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(sponsor.status)}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.05 + 0.2, duration: 0.3 }}
        >
          {sponsor.status}
        </motion.span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
          <div className="text-xs text-[var(--color-text-muted)] mb-1">Monthly</div>
          <div className="font-semibold text-[var(--color-text-primary)]">{sponsor.monthlyAmount || "-"}</div>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
          <div className="text-xs text-[var(--color-text-muted)] mb-1">Total</div>
          <div className="font-semibold text-[var(--color-text-primary)]">{sponsor.totalDonations || "-"}</div>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-2">
          <Mail className="w-4 h-4 text-[var(--color-text-muted)] flex-shrink-0" />
          <span className="text-sm text-[var(--color-text-secondary)] truncate">{sponsor.email}</span>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-2">
          <Phone className="w-4 h-4 text-[var(--color-text-muted)] flex-shrink-0" />
          <span className="text-sm text-[var(--color-text-secondary)] truncate">{sponsor.phoneNumber}</span>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[var(--color-text-muted)] flex-shrink-0" />
          <span className="text-sm text-[var(--color-text-secondary)] truncate">{sponsor.country}</span>
        </div>
        <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-muted)]">Joined</span>
          <span className="text-sm font-medium text-[var(--color-text-primary)]">{formatDate(sponsor.joinedDate)}</span>
        </div>
      </div>
    </motion.div>
  );
}

function SponsorListItem({ sponsor, onViewSponsor }: { sponsor: Sponsor; onViewSponsor: (sponsorId: string) => void }) {
  const getStatusColor = (status: FilterType) => {
    switch (status) {
      case "Active": return "bg-green-500/10 text-green-600";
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
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-2xl p-4 shadow-[var(--shadow-soft)] border border-[var(--color-border)] cursor-pointer mb-3"
      onClick={() => onViewSponsor(sponsor.id)}
    >
      <div className="grid grid-cols-[auto_1fr_1fr_auto_auto_auto_auto] gap-4 items-center">
        <div className="w-12 h-12 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-border)] flex items-center justify-center flex-shrink-0">
          <UserPlus className="w-6 h-6 text-[var(--color-success)]" />
        </div>
        <div className="min-w-0">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Sponsor</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{sponsor.name}</div>
          <div className="text-xs text-[var(--color-text-muted)] truncate">{sponsor.email}</div>
        </div>
        <div className="min-w-0 hidden md:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Country</div>
          <div className="text-sm text-[var(--color-text-secondary)] truncate">{sponsor.country}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Sponsorships</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">{sponsor.sponsorships}</div>
        </div>
        <div className="text-right hidden lg:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Monthly</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">{sponsor.monthlyAmount || "-"}</div>
        </div>
        <div className="text-right hidden xl:block">
          <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Total</div>
          <div className="text-sm text-[var(--color-text-secondary)]">{sponsor.totalDonations || "-"}</div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(sponsor.status)}`}>
            {sponsor.status}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export function SponsorsPage({ onViewSponsor }: SponsorsPageProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewType, setViewType] = useState<ViewType>("list");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: apiFilters } = useFilterOptions("sponsors");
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

  const { data: apiSponsors, isLoading, isError, refetch } = useSponsors(queryParams);
  const normalizedSponsors = apiSponsors?.data?.map(normalizeSponsor) ?? [];
  const sponsorsSource = normalizedSponsors;
  const totalSponsors = apiSponsors?.pagination?.total ?? sponsorsSource.length;

  const filteredSponsors = sponsorsSource.filter((sponsor) => {
    const matchesFilter = selectedFilter === "All" || sponsor.status === selectedFilter;
    const matchesSearch =
      sponsor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sponsor.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sponsor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sponsor.country.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (isLoading && sponsorsSource.length === 0) {
    return <LoadingSpinner />;
  }

  const stats = {
    total: totalSponsors,
    active: filteredSponsors.filter((s) => s.status === "Active").length,
    pending: filteredSponsors.filter((s) => s.status === "Pending").length,
    inactive: filteredSponsors.filter((s) => s.status === "Inactive").length,
  };

  return (
    <div className="space-y-6">
      {isError && (
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)] rounded-2xl p-4 flex items-center justify-between gap-3">
          <span>Unable to load sponsors from the API.</span>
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
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <h2 className="text-[var(--color-text-secondary)] mb-1">Sponsorship Management</h2>
          <h1 className="text-[var(--color-text-primary)]">Sponsors</h1>
          <p className="text-[var(--color-text-secondary)]">Total sponsors: <span className="text-[var(--color-success)] font-medium">{totalSponsors}</span></p>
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
            <span className="hidden sm:inline">Create Sponsor</span>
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

      {/* Search & Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="flex flex-col lg:flex-row gap-4"
      >
        <div className="relative flex-1 max-w-xl w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search sponsors by name, ID, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full bg-[var(--color-bg-card)] backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-success)] transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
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
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {[{ label: "Total", value: stats.total }, { label: "Active", value: stats.active }, { label: "Pending", value: stats.pending }, { label: "Inactive", value: stats.inactive }].map((stat, idx) => (
          <motion.div
            key={stat.label}
            whileHover={{ y: -2 }}
            className="bg-[var(--color-bg-card)] rounded-2xl p-4 border border-[var(--color-border)] shadow-[var(--shadow-soft)]"
          >
            <div className="text-xs text-[var(--color-text-muted)] mb-1">{stat.label}</div>
            <div className="text-2xl font-semibold text-[var(--color-text-primary)]">{stat.value}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Sponsors Grid/List */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${
          viewType === "card" ? "md:grid" : "md:hidden"
        }`}
      >
        {filteredSponsors.map((sponsor, index) => (
          <SponsorCard key={sponsor.id} sponsor={sponsor} index={index} onViewSponsor={onViewSponsor} />
        ))}
      </div>
      <div className={`hidden md:block ${viewType === "list" ? "md:block" : "md:hidden"}`}>
        <div className="overflow-x-auto">
          <div className="min-w-[720px] space-y-3">
            {filteredSponsors.map((sponsor) => (
              <SponsorListItem key={sponsor.id} sponsor={sponsor} onViewSponsor={onViewSponsor} />
            ))}
          </div>
        </div>
      </div>

      {filteredSponsors.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <p className="text-[var(--color-text-secondary)]">No sponsors found</p>
        </motion.div>
      )}

      <AnimatePresence>
        {showCreateModal && (
          <CreateSponsorModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
