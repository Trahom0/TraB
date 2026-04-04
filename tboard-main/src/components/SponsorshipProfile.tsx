import { motion } from "motion/react";
import { ArrowLeft, Heart, User, Calendar, DollarSign, TrendingUp, ExternalLink, CreditCard } from "lucide-react";
import { useSponsorship } from "../hooks/useSponsorships";
import { LoadingSpinner } from "./common/LoadingSpinner";

interface Transaction {
  id: string;
  amount: string;
  date: string;
  type: string;
  status: string;
  paymentMethod: string;
}

interface SponsorshipProfileData {
  id: string;
  sponsorId: string;
  sponsorName: string;
  orphanId: string;
  orphanName: string;
  monthlyAmount: string;
  totalDonated: string;
  startDate: string;
  status: string;
  nextPayment: string;
  duration: string;
  transactions: Transaction[];
}

interface SponsorshipProfileProps {
  sponsorshipId: string;
  onBack: () => void;
  onViewSponsor: (sponsorId: string) => void;
  onViewOrphan: (orphanId: string) => void;
}

const formatDate = (value?: string, fallback = "—") => {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date.toLocaleDateString();
};

export function SponsorshipProfile({ sponsorshipId, onBack, onViewSponsor, onViewOrphan }: SponsorshipProfileProps) {
  const { data: sponsorship, isLoading, isError, refetch } = useSponsorship(sponsorshipId);

  const data: SponsorshipProfileData = {
    id: sponsorship?.id ?? sponsorshipId,
    sponsorId: sponsorship?.sponsorId ?? "",
    sponsorName: sponsorship?.sponsorName ?? "",
    orphanId: sponsorship?.orphanId ?? "",
    orphanName: sponsorship?.orphanName ?? "",
    monthlyAmount: sponsorship?.monthlyAmount ? `$${sponsorship.monthlyAmount}` : "",
    totalDonated: sponsorship?.totalPaid ? `$${sponsorship.totalPaid}` : "",
    startDate: sponsorship?.startDate ?? "",
    status: sponsorship?.status ?? "Unknown",
    nextPayment: "",
    duration: "",
    transactions: [],
  };

  if (isLoading && !sponsorship) {
    return <LoadingSpinner />;
  }

  if (isError && !sponsorship) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 text-center space-y-3">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">Unable to load sponsorship</h2>
          <p className="text-[var(--color-text-secondary)]">Please check the API connection and try again.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 rounded-full bg-[var(--color-success)] text-white text-sm font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-500/10 text-green-600";
      case "Completed": return "bg-green-500/10 text-green-600";
      case "Pending": return "bg-blue-500/10 text-blue-600";
      case "Cancelled": return "bg-red-500/10 text-red-600";
      case "Failed": return "bg-red-500/10 text-red-600";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-end justify-between"
      >
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={onBack}
            className="w-12 h-12 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-success)] hover:border-[var(--color-success)] transition-all duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div>
            <h2 className="text-[var(--color-text-secondary)] mb-1">
              Sponsorship Management
            </h2>
            <h1 className="text-[var(--color-text-primary)]">
              Sponsorship Details
            </h1>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Sponsorship Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Basic Info Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex flex-col items-center mb-6">
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className="mb-4"
              >
                <Heart className="w-24 h-24 text-gray-800" fill="currentColor" />
              </motion.div>
              <h3 className="font-semibold text-[var(--color-text-primary)] text-center text-xl mb-2">
                {data.id}
              </h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(data.status)}`}>
                {data.status}
              </span>
            </div>

            <div className="space-y-3">
              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3">
                <div className="text-xs text-[var(--color-text-muted)] mb-2">Sponsorship ID</div>
                <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.id}</div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Start Date</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    {formatDate(data.startDate)}
                  </div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Duration</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.duration}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-600" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Next Payment</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    {data.nextPayment !== "-" ? formatDate(data.nextPayment, "N/A") : "N/A"}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Financial Overview Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-[var(--color-success)]" />
              <h3 className="font-semibold text-[var(--color-text-primary)]">Financial Summary</h3>
            </div>

            <div className="space-y-3">
              <div className="bg-gradient-to-br from-[var(--color-success)]/10 to-[var(--color-primary-dark)]/10 rounded-xl p-4 border border-[var(--color-success)]/20">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Total Donated</div>
                <div className="text-3xl font-semibold text-[var(--color-success)]">{data.totalDonated}</div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Monthly Amount</div>
                <div className="text-2xl font-semibold text-[var(--color-text-primary)]">{data.monthlyAmount}</div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Total Payments</div>
                <div className="text-2xl font-semibold text-[var(--color-text-primary)]">{data.transactions.length}</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column - Parties & Transactions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sponsor & Orphan Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <h3 className="font-semibold text-[var(--color-text-primary)] mb-4">
              Sponsorship Parties
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Sponsor Card */}
              <motion.div
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                onClick={() => onViewSponsor(data.sponsorId)}
                className="bg-[var(--color-bg-secondary)] rounded-2xl p-5 cursor-pointer hover:shadow-[var(--shadow-soft)] transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-[var(--color-text-muted)] mb-1">Sponsor</div>
                      <h4 className="font-semibold text-[var(--color-text-primary)]">{data.sponsorName}</h4>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[var(--color-text-muted)]" />
                </div>
                <div className="bg-[var(--color-bg-card)] rounded-xl p-3">
                  <div className="text-xs text-[var(--color-text-muted)]">Sponsor ID</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.sponsorId}</div>
                </div>
              </motion.div>

              {/* Orphan Card */}
              <motion.div
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                onClick={() => onViewOrphan(data.orphanId)}
                className="bg-[var(--color-bg-secondary)] rounded-2xl p-5 cursor-pointer hover:shadow-[var(--shadow-soft)] transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center">
                      <Heart className="w-6 h-6 text-white" fill="white" />
                    </div>
                    <div>
                      <div className="text-xs text-[var(--color-text-muted)] mb-1">Orphan</div>
                      <h4 className="font-semibold text-[var(--color-text-primary)]" dir="rtl">{data.orphanName}</h4>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[var(--color-text-muted)]" />
                </div>
                <div className="bg-[var(--color-bg-card)] rounded-xl p-3">
                  <div className="text-xs text-[var(--color-text-muted)]">Orphan ID</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.orphanId}</div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[var(--color-success)]" />
                <h3 className="font-semibold text-[var(--color-text-primary)]">
                  Transaction History ({data.transactions.length})
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {data.transactions.map((transaction, index) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * index, ease: "easeOut" }}
                  className="bg-[var(--color-bg-secondary)] rounded-2xl p-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 sm:items-center">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-xl bg-[var(--color-success)]/10 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-[var(--color-success)]" />
                    </div>

                    {/* Type & ID */}
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--color-text-primary)] truncate">
                        {transaction.type}
                      </div>
                      <div className="text-xs text-[var(--color-text-muted)]">
                        {transaction.id}
                      </div>
                    </div>

                    {/* Date */}
                    <div className="text-right hidden md:block">
                      <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Date</div>
                      <div className="text-sm text-[var(--color-text-secondary)]">
                        {formatDate(transaction.date)}
                      </div>
                    </div>

                    {/* Payment Method */}
                    <div className="hidden lg:block">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-bg-card)]">
                        <CreditCard className="w-4 h-4 text-[var(--color-text-muted)]" />
                        <span className="text-xs text-[var(--color-text-secondary)]">{transaction.paymentMethod}</span>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="text-right">
                      <div className="text-sm font-semibold text-[var(--color-success)]">
                        {transaction.amount}
                      </div>
                    </div>

                    {/* Status */}
                    <div>
                      <span className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(transaction.status)}`}>
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {data.transactions.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-[var(--color-text-muted)]" />
                </div>
                <p className="text-[var(--color-text-secondary)]">No transactions yet</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
