import { motion } from "motion/react";
import { ArrowLeft, User, Hash, Mail, Phone, MapPin, Calendar, Users, Shield, UserCheck } from "lucide-react";
import { useGuardian, useGuardianOrphans } from "../hooks/useGuardians";
import { LoadingSpinner } from "./common/LoadingSpinner";

interface OrphanData {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female";
  status: string;
  birthDate: string;
  isRevised: boolean;
}

interface GuardianProfileData {
  id: string;
  code: string;
  nationalId: string;
  name: string;
  email: string;
  phoneNumber: string;
  place: string;
  counts: number;
  revised: number;
  createdAt: string;
  status: string;
  orphans: OrphanData[];
}

interface GuardianProfileProps {
  guardianId: string;
  onBack: () => void;
  onViewOrphan: (orphanId: string) => void;
}

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

export function GuardianProfile({ guardianId, onBack, onViewOrphan }: GuardianProfileProps) {
  const { data: guardian, isLoading, isError, refetch } = useGuardian(guardianId);
  const { data: guardianOrphans } = useGuardianOrphans(guardianId);

  const orphanItems = guardianOrphans?.data ?? [];
  const mappedOrphans: OrphanData[] = orphanItems.map((orphan) => {
    const statusRaw = String(orphan.status || "").toLowerCase();
    const statusLabel = statusRaw === "approved"
      ? "Approved"
      : statusRaw === "sponsored" || statusRaw === "active"
        ? "Sponsored"
        : statusRaw === "incompleted" || statusRaw === "inactive"
          ? "Incomplete"
          : statusRaw === "other" || statusRaw === "others"
            ? "Others"
            : "New";

    return {
      id: orphan.id,
      name: orphan.name ?? "",
      age: orphan.age ?? 0,
      gender: orphan.gender === "female" ? "Female" : "Male",
      status: statusLabel,
      birthDate: orphan.enrollmentDate || orphan.dateSignedUp || "",
      isRevised: ["approved", "sponsored", "active"].includes(statusRaw),
    };
  });

  const data: GuardianProfileData = {
    id: guardian?.id ?? guardianId,
    code: (guardian as any)?.code ?? "",
    nationalId: guardian?.nationalId ?? "",
    name: guardian?.name ?? "",
    email: guardian?.email ?? "",
    phoneNumber: guardian?.phone ?? "",
    place: guardian?.address ?? guardian?.city ?? "",
    counts: guardian?.orphansCount ?? 0,
    revised: (guardian as any)?.revisedCount ?? 0,
    createdAt: guardian?.joinDate ?? "",
    status: guardian?.verificationStatus ?? "Unknown",
    orphans: mappedOrphans,
  };

  if (isLoading && !guardian) {
    return <LoadingSpinner />;
  }

  if (isError && !guardian) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 text-center space-y-3">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">Unable to load guardian</h2>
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
      case "Verified": return "bg-[var(--color-success)]/10 text-[var(--color-success)]";
      case "Pending": return "bg-blue-500/10 text-blue-600";
      case "Inactive": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      case "Approved": return "bg-green-500/10 text-green-600";
      case "New": return "bg-blue-500/10 text-blue-600";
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
              Orphan Management
            </h2>
            <h1 className="text-[var(--color-text-primary)]">
              Guardian Profile
            </h1>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Guardian Info */}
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
                <UserCheck className="w-12 h-12 text-white" />
              </motion.div>
              <h3 className="font-semibold text-[var(--color-text-primary)] text-center text-xl mb-2">
                {data.name}
              </h3>
            </div>

            <div className="space-y-3">
              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Shield className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Guardian Code</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.code || "—"}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Hash className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">National ID</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.nationalId || "—"}</div>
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
                <MapPin className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Location</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]" dir="rtl">{data.place}</div>
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Created At</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    {formatDate(data.createdAt)}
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
              <Users className="w-5 h-5 text-[var(--color-success)]" />
              <h3 className="font-semibold text-[var(--color-text-primary)]">Statistics</h3>
            </div>

            <div className="space-y-3">
              <div className="bg-gradient-to-br from-[var(--color-success)]/10 to-[var(--color-primary-dark)]/10 rounded-xl p-4 border border-[var(--color-success)]/20">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Total Orphans</div>
                <div className="text-3xl font-semibold text-[var(--color-success)]">{data.counts}</div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Revised</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-semibold text-[var(--color-text-primary)]">{data.revised}</span>
                  <span className="text-sm text-[var(--color-text-secondary)]">of {data.counts}</span>
                </div>
                <div className="mt-2 h-2 bg-[var(--color-bg-card)] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[var(--color-success)] to-[var(--color-primary-dark)] rounded-full transition-all duration-500"
                    style={{ width: `${data.counts > 0 ? (data.revised / data.counts) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Pending Review</div>
                <div className="text-2xl font-semibold text-[var(--color-text-primary)]">
                  {data.counts - data.revised}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column - Orphans List */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--color-success)]" />
                <h3 className="font-semibold text-[var(--color-text-primary)]">
                  Orphans Under Support ({data.orphans.length})
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {data.orphans.map((orphan, index) => (
                <motion.div
                  key={orphan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * index, ease: "easeOut" }}
                  whileHover={{ x: 4, transition: { duration: 0.2 } }}
                  onClick={() => onViewOrphan(orphan.id)}
                  className="bg-[var(--color-bg-secondary)] rounded-2xl p-4 cursor-pointer hover:shadow-[var(--shadow-soft)] transition-all duration-200"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto_auto_auto_auto] gap-4 sm:items-center">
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

                    {/* Birth Date */}
                    <div className="text-center hidden md:block">
                      <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Birth Date</div>
                      <div className="text-sm text-[var(--color-text-secondary)]">
                        {formatDate(orphan.birthDate)}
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

                    {/* Revised Status */}
                    <div>
                      {orphan.isRevised ? (
                        <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--color-success)]/10 text-[var(--color-success)] whitespace-nowrap">
                          ✓ Revised
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-gray-500/10 text-gray-600 whitespace-nowrap">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {data.orphans.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-[var(--color-text-muted)]" />
                </div>
                <p className="text-[var(--color-text-secondary)]">No orphans under this guardian's care</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
