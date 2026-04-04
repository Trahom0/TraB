import { motion } from "motion/react";
import { ArrowLeft, Heart, Mail, Phone, MapPin, Calendar, DollarSign, TrendingUp, CreditCard, User, Globe, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { CreateSponsorshipModal } from "./SponsorshipModals";
import { useSponsor } from "../hooks/useSponsors";
import { useSponsorships } from "../hooks/useSponsorships";
import { LoadingSpinner } from "./common/LoadingSpinner";

interface SponsoredOrphan {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female";
  monthlyAmount: string;
  startDate: string;
  status: string;
  photo?: string;
}

interface Transaction {
  id: string;
  amount: string;
  date: string;
  type: string;
  status: string;
}

interface SponsorProfileData {
  id: string;
  code?: string;
  name: string;
  nickname?: string;
  displayName: string;
  email: string;
  phoneNumber: string;
  country: string;
  city: string;
  totalDonations: string;
  monthlyAmount: string;
  sponsorships: number;
  status: string;
  joinedDate: string;
  lastDonation: string;
  sponsoredOrphans: SponsoredOrphan[];
  recentTransactions: Transaction[];
}

interface SponsorProfileProps {
  sponsorId: string;
  onBack: () => void;
  onViewOrphan: (orphanId: string) => void;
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

export function SponsorProfile({ sponsorId, onBack, onViewOrphan }: SponsorProfileProps) {
  const { data: sponsor, isLoading, isError, refetch } = useSponsor(sponsorId);
  const { data: sponsorshipsResponse } = useSponsorships({
    sponsorId,
    status: "all",
    limit: 200,
    page: 1,
  });
  const [isCreateSponsorshipModalOpen, setIsCreateSponsorshipModalOpen] = useState(false);

  const displayName = (sponsor as any)?.displayName
    ?? formatSponsorName(sponsor?.name, (sponsor as any)?.nickname ?? (sponsor as any)?.sponsorNickname);

  const sponsoredOrphans = useMemo(() => {
    const list = sponsorshipsResponse?.data ?? [];
    return list
      .filter((s) => s.status?.toLowerCase() !== "cancelled")
      .map((s) => {
        const gender = (s.orphanGender ?? "").toString().toLowerCase() === "female" ? "Female" : "Male";
        return {
          id: s.orphanId,
          name: s.orphanName || "—",
          age: typeof s.orphanAge === "number" ? s.orphanAge : 0,
          gender,
          monthlyAmount: s.monthlyAmount ? `$${s.monthlyAmount}` : "—",
          startDate: s.startDate || "",
          status: s.status ? s.status.charAt(0).toUpperCase() + s.status.slice(1) : "Active",
          photo: s.orphanPhoto || undefined,
        };
      });
  }, [sponsorshipsResponse?.data]);

  const data: SponsorProfileData = {
    id: sponsor?.id ?? sponsorId,
    code: sponsor?.code ?? "",
    name: sponsor?.name ?? "",
    nickname: (sponsor as any)?.nickname ?? (sponsor as any)?.sponsorNickname ?? "",
    displayName,
    email: sponsor?.email ?? "",
    phoneNumber: sponsor?.phone ?? "",
    country: sponsor?.country ?? "",
    city: sponsor?.city ?? "",
    totalDonations: sponsor?.totalContributions ? `$${sponsor.totalContributions}` : "",
    monthlyAmount: "",
    sponsorships: sponsor?.activeSponsorships ?? 0,
    status: sponsor?.status ?? "Unknown",
    joinedDate: sponsor?.joinDate ?? "",
    lastDonation: "",
    sponsoredOrphans,
    recentTransactions: [],
  };

  if (isLoading && !sponsor) {
    return <LoadingSpinner />;
  }

  if (isError && !sponsor) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 text-center space-y-3">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">Unable to load sponsor</h2>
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
      case "Inactive": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      case "Failed": return "bg-red-500/10 text-red-600";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  const getGenderColor = (gender: string) => {
    return gender === "Male" ? "bg-blue-500/10 text-blue-600" : "bg-pink-500/10 text-pink-600";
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
              Sponsor Profile
            </h1>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Sponsor Info */}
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
                className="w-24 h-24 rounded-full bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center mb-4"
              >
                <Heart className="w-12 h-12 text-white" fill="white" />
              </motion.div>
              <h3 className="font-semibold text-[var(--color-text-primary)] text-center text-xl mb-2">
                {data.displayName}
              </h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(data.status)}`}>
                {data.status}
              </span>
            </div>

            <div className="space-y-3">
              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Sponsor Code</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.code || data.id}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Mail className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-[var(--color-text-muted)]">Email</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)] truncate">{data.email}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Phone className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Phone Number</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.phoneNumber}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Globe className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Country</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.country}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <MapPin className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">City</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.city}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Member Since</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    {formatDate(data.joinedDate)}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Statistics Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-[var(--color-success)]" />
              <h3 className="font-semibold text-[var(--color-text-primary)]">Financial Overview</h3>
            </div>

            <div className="space-y-3">
              <div className="bg-gradient-to-br from-[var(--color-success)]/10 to-[var(--color-primary-dark)]/10 rounded-xl p-4 border border-[var(--color-success)]/20">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Total Donations</div>
                <div className="text-3xl font-semibold text-[var(--color-success)]">{data.totalDonations}</div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Monthly Contribution</div>
                <div className="text-2xl font-semibold text-[var(--color-text-primary)]">{data.monthlyAmount}</div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Active Sponsorships</div>
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-[var(--color-success)]" fill="currentColor" />
                  <span className="text-2xl font-semibold text-[var(--color-text-primary)]">{data.sponsorships}</span>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Last Donation</div>
                <div className="text-sm font-medium text-[var(--color-text-primary)]">
                  {formatDate(data.lastDonation)}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column - Sponsored Orphans & Transactions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sponsored Orphans */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-[var(--color-success)]" fill="currentColor" />
                <h3 className="font-semibold text-[var(--color-text-primary)]">
                  Sponsored Orphans ({data.sponsoredOrphans.length})
                </h3>
              </div>
              <motion.button
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsCreateSponsorshipModalOpen(true)}
                className="w-12 h-12 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-success)] hover:border-[var(--color-success)] transition-all duration-200"
              >
                <Plus className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="space-y-3">
              {data.sponsoredOrphans.map((orphan, index) => (
                <motion.div
                  key={orphan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * index, ease: "easeOut" }}
                  whileHover={{ x: 4, transition: { duration: 0.2 } }}
                  onClick={() => onViewOrphan(orphan.id)}
                  className="bg-[var(--color-bg-secondary)] rounded-2xl p-4 cursor-pointer hover:shadow-[var(--shadow-soft)] transition-all duration-200"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 sm:items-center">
                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      orphan.gender === "Male" 
                        ? "bg-blue-500/20 text-blue-600" 
                        : "bg-pink-500/20 text-pink-600"
                    }`}>
                      <User className="w-6 h-6" />
                    </div>

                    {/* Name & ID */}
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--color-text-primary)] truncate" dir="rtl">
                        {orphan.name}
                      </div>
                      <div className="text-xs text-[var(--color-text-muted)]">
                        {orphan.id}
                      </div>
                    </div>

                    {/* Age */}
                    <div className="text-center hidden sm:block">
                      <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Age</div>
                      <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {orphan.age}
                      </div>
                    </div>

                    {/* Monthly Amount */}
                    <div className="text-center">
                      <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Monthly</div>
                      <div className="text-sm font-semibold text-[var(--color-success)]">
                        {orphan.monthlyAmount}
                      </div>
                    </div>

                    {/* Gender */}
                    <div className="hidden lg:block">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${getGenderColor(orphan.gender)}`}>
                        {orphan.gender}
                      </span>
                    </div>

                    {/* Status */}
                    <div>
                      <span className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(orphan.status)}`}>
                        {orphan.status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {data.sponsoredOrphans.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-[var(--color-text-muted)]" />
                </div>
                <p className="text-[var(--color-text-secondary)]">No active sponsorships</p>
              </div>
            )}
          </motion.div>

          {/* Recent Transactions */}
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
                  Recent Transactions
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {data.recentTransactions.map((transaction, index) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * index, ease: "easeOut" }}
                  className="bg-[var(--color-bg-secondary)] rounded-2xl p-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto_auto] gap-4 sm:items-center">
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

            {data.recentTransactions.length === 0 && (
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

      {/* Create Sponsorship Modal */}
      {isCreateSponsorshipModalOpen && (
        <CreateSponsorshipModal
          onClose={() => setIsCreateSponsorshipModalOpen(false)}
          sponsorId={data.id}
          sponsorName={data.displayName}
        />
      )}
    </div>
  );
}
