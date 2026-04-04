import { motion } from "motion/react";
import { UserPlus, CheckCircle, Heart, DollarSign, Search } from "lucide-react";
import { useState } from "react";
import { useCreateSponsor, useSponsors } from "../hooks/useSponsors";
import { useCreateSponsorship } from "../hooks/useSponsorships";
import { useOrphans } from "../hooks/useOrphans";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import type { CreateSponsorPayload } from "../types";

// Create Sponsor Modal
export function CreateSponsorModal({
  onClose,
}: {
  onClose: () => void;
  isOpen?: boolean;
}) {
  const createSponsor = useCreateSponsor();
  const [formState, setFormState] = useState<CreateSponsorPayload>({
    name: "",
    nickname: "",
    email: "",
    phone: "",
    city: "",
    preferredPayment: "",
    status: "active",
  });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");

  const handleChange = (field: keyof CreateSponsorPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = e.target.value;
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!formState.name.trim()) nextErrors.name = "Name is required";
    if (!formState.email.trim()) nextErrors.email = "Email is required";
    if (!formState.phone.trim()) nextErrors.phone = "Phone is required";
    if (formState.phone && !phoneRegex.test(formState.phone.trim())) nextErrors.phone = "Use international format (e.g. +970599123456)";
    if (!formState.city.trim()) nextErrors.city = "City is required";
    if (!formState.preferredPayment.trim()) nextErrors.preferredPayment = "Preferred payment is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    setSubmitError("");
    if (!validate()) return;
    try {
      await createSponsor.mutateAsync({
        ...formState,
        nickname: formState.nickname?.trim() || undefined,
      });
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create sponsor";
      setSubmitError(message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--color-bg-card)] rounded-3xl shadow-2xl border border-[var(--color-border)] max-w-2xl w-full overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[var(--color-border)] bg-[var(--color-success)]/5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-[var(--color-success)]" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">
                Create New Sponsor
              </h2>
              <p className="text-sm text-[var(--color-text-muted)]">
                Add a new sponsor to the system
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {!submitted ? (
            <>
              {/* Name Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formState.name}
                  onChange={handleChange("name")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Enter sponsor's full name"
                />
                {errors.name && <p className="text-xs text-red-500 mt-2">{errors.name}</p>}
              </div>

              {/* Nickname Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Nickname (optional)
                </label>
                <input
                  type="text"
                  value={formState.nickname ?? ""}
                  onChange={handleChange("nickname")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Preferred display name"
                />
              </div>

              {/* Email Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formState.email}
                  onChange={handleChange("email")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="sponsor@example.com"
                />
                {errors.email && <p className="text-xs text-red-500 mt-2">{errors.email}</p>}
              </div>

              {/* Phone Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formState.phone}
                  onChange={handleChange("phone")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="+970 599 123 456"
                />
                {errors.phone && <p className="text-xs text-red-500 mt-2">{errors.phone}</p>}
              </div>

              {/* City Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={formState.city}
                  onChange={handleChange("city")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Gaza"
                />
                {errors.city && <p className="text-xs text-red-500 mt-2">{errors.city}</p>}
              </div>

              {/* Preferred Payment */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Preferred Payment *
                </label>
                <input
                  type="text"
                  value={formState.preferredPayment}
                  onChange={handleChange("preferredPayment")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Bank transfer"
                />
                {errors.preferredPayment && <p className="text-xs text-red-500 mt-2">{errors.preferredPayment}</p>}
              </div>

              {/* Status */}
              <div className="mb-2">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Status
                </label>
                <select
                  value={formState.status ?? "active"}
                  onChange={handleChange("status")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              {submitError && (
                <div className="mt-4 text-sm text-red-500">{submitError}</div>
              )}
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h4 className="font-semibold text-[var(--color-text-primary)] mb-2">
                Sponsor Created Successfully!
              </h4>
              <p className="text-sm text-[var(--color-text-muted)]">
                {formState.name} has been added to the system
              </p>
            </motion.div>
          )}
        </div>

        {/* Modal Footer */}
        {!submitted && (
          <div className="p-6 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="px-6 py-3 rounded-2xl bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-border)] transition-all duration-200"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={createSponsor.isPending}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <UserPlus className="w-4 h-4" />
              {createSponsor.isPending ? "Creating..." : "Create Sponsor"}
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// Create Sponsorship Modal
export function CreateSponsorshipModal({
  onClose,
  sponsorId,
  sponsorName,
  orphanId,
  orphanName,
}: {
  onClose: () => void;
  sponsorId?: string;
  sponsorName?: string;
  orphanId?: string;
  orphanName?: string;
}) {
  const currentYear = new Date().getFullYear();
  const [selectedOrphan, setSelectedOrphan] = useState(orphanId || "");
  const [selectedSponsor, setSelectedSponsor] = useState(sponsorId || "");
  const [year, setYear] = useState(currentYear.toString());
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString());
  const [amount, setAmount] = useState("150");
  const [paymentFrequency, setPaymentFrequency] = useState<"monthly" | "quarterly" | "annual">("monthly");
  const [status, setStatus] = useState<"active" | "pending" | "completed" | "cancelled">("active");
  const [submitted, setSubmitted] = useState(false);
  const [sponsorSearchQuery, setSponsorSearchQuery] = useState("");
  const [orphanSearchQuery, setOrphanSearchQuery] = useState("");
  const debouncedSponsorSearch = useDebouncedValue(sponsorSearchQuery, 300);
  const debouncedOrphanSearch = useDebouncedValue(orphanSearchQuery, 300);
  const createSponsorship = useCreateSponsorship();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");

  const sponsorQuery = {
    search: debouncedSponsorSearch || undefined,
    limit: 20,
  };
  const orphanQuery = {
    search: debouncedOrphanSearch || undefined,
    limit: 20,
  };

  const { data: sponsorData, isLoading: sponsorsLoading } = useSponsors(sponsorQuery);
  const { data: orphanData, isLoading: orphansLoading } = useOrphans(orphanQuery);

  const availableOrphans = (orphanData?.data ?? []).map((orphan: any) => ({
    id: orphan.id,
    name: orphan.name,
    age: orphan.age ?? 0,
  }));

  const formatSponsorName = (name?: string, nickname?: string) => {
    const safeName = (name ?? "").trim();
    const safeNick = (nickname ?? "").trim();
    if (safeNick && safeName && safeNick.toLowerCase() !== safeName.toLowerCase()) {
      return `${safeNick} (${safeName})`;
    }
    return safeNick || safeName || "—";
  };

  const availableSponsors = (sponsorData?.data ?? []).map((sponsor: any) => ({
    id: sponsor.id,
    name: formatSponsorName(sponsor.name, sponsor.nickname ?? sponsor.sponsorNickname),
    city: sponsor.city ?? sponsor.country ?? "",
    email: sponsor.email ?? "",
  }));

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Filter orphans based on search query
  const filteredOrphans = availableOrphans.filter(orphan => {
    const query = orphanSearchQuery.toLowerCase();
    return (
      orphan.name.toLowerCase().includes(query) ||
      orphan.id.toLowerCase().includes(query) ||
      orphan.age.toString().includes(query)
    );
  });

  // Filter sponsors based on search query
  const filteredSponsors = availableSponsors.filter(sponsor => {
    const query = sponsorSearchQuery.toLowerCase();
    return (
      sponsor.name.toLowerCase().includes(query) ||
      sponsor.id.toLowerCase().includes(query) ||
      sponsor.city.toLowerCase().includes(query) ||
      sponsor.email.toLowerCase().includes(query)
    );
  });

  const handleSubmit = async () => {
    setSubmitError("");
    const nextErrors: Record<string, string> = {};
    if (!selectedSponsor) nextErrors.sponsor = "Sponsor is required";
    if (!selectedOrphan) nextErrors.orphan = "Orphan is required";
    if (!amount || Number(amount) <= 0) nextErrors.amount = "Enter a valid monthly amount";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;

    try {
      await createSponsorship.mutateAsync({
        sponsorId: selectedSponsor,
        orphanId: selectedOrphan,
        monthlyAmount: Number(amount),
        paymentFrequency,
        startDate,
        status,
      });
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create sponsorship";
      setSubmitError(message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--color-bg-card)] rounded-3xl shadow-2xl border border-[var(--color-border)] max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[var(--color-border)] bg-[var(--color-success)]/5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center">
              <Heart className="w-6 h-6 text-[var(--color-success)]" fill="currentColor" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">
                Create Sponsorship
              </h2>
              <p className="text-sm text-[var(--color-text-muted)]">
                {sponsorName
                  ? `For ${sponsorName}`
                  : orphanName
                    ? `For ${orphanName}`
                    : "Add a new sponsorship"}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {!submitted ? (
            <>
              {/* Select Sponsor */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-3">
                  Select Sponsor *
                </label>
                {errors.sponsor && <p className="text-xs text-red-500 mb-2">{errors.sponsor}</p>}
                {/* Search Input */}
                <div className="relative mb-3">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
                  <input
                    type="text"
                    value={sponsorSearchQuery}
                    onChange={(e) => setSponsorSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                    placeholder="Search by name, code, email, or country..."
                  />
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                  {sponsorsLoading ? (
                    <div className="text-center py-6 text-[var(--color-text-muted)]">Loading sponsors...</div>
                  ) : filteredSponsors.length > 0 ? (
                    filteredSponsors.map((sponsor) => (
                      <button
                        key={sponsor.id}
                        onClick={() => setSelectedSponsor(sponsor.id)}
                        className={`w-full px-4 py-3 rounded-2xl border-2 transition-all duration-200 text-left ${
                          selectedSponsor === sponsor.id
                            ? "border-[var(--color-success)] bg-[var(--color-success)]/10"
                            : "border-[var(--color-border)] bg-[var(--color-bg-secondary)] hover:border-[var(--color-success)]/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-[var(--color-text-primary)]">
                              {sponsor.name}
                            </div>
                            <div className="text-xs text-[var(--color-text-muted)]">
                              {sponsor.id} • {sponsor.city}
                            </div>
                          </div>
                          {selectedSponsor === sponsor.id && (
                            <CheckCircle className="w-5 h-5 text-[var(--color-success)]" />
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-6 text-[var(--color-text-muted)]">
                      {sponsorSearchQuery ? `No sponsors found matching "${sponsorSearchQuery}"` : "Start typing to search sponsors"}
                    </div>
                  )}
                </div>
              </div>

              {/* Select Orphan */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-3">
                  Select Orphan *
                </label>
                {errors.orphan && <p className="text-xs text-red-500 mb-2">{errors.orphan}</p>}
                {/* Search Input */}
                <div className="relative mb-3">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
                  <input
                    type="text"
                    value={orphanSearchQuery}
                    onChange={(e) => setOrphanSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                    placeholder="Search by name, code, or age..."
                  />
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                  {orphansLoading ? (
                    <div className="text-center py-6 text-[var(--color-text-muted)]">Loading orphans...</div>
                  ) : filteredOrphans.length > 0 ? (
                    filteredOrphans.map((orphan) => (
                      <button
                        key={orphan.id}
                        onClick={() => setSelectedOrphan(orphan.id)}
                        className={`w-full px-4 py-3 rounded-2xl border-2 transition-all duration-200 text-left ${
                          selectedOrphan === orphan.id
                            ? "border-[var(--color-success)] bg-[var(--color-success)]/10"
                            : "border-[var(--color-border)] bg-[var(--color-bg-secondary)] hover:border-[var(--color-success)]/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-[var(--color-text-primary)]" dir="rtl">
                              {orphan.name}
                            </div>
                            <div className="text-xs text-[var(--color-text-muted)]">
                              {orphan.id} • {orphan.age} years old
                            </div>
                          </div>
                          {selectedOrphan === orphan.id && (
                            <CheckCircle className="w-5 h-5 text-[var(--color-success)]" />
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-6 text-[var(--color-text-muted)]">
                      {orphanSearchQuery ? `No orphans found matching "${orphanSearchQuery}"` : "Start typing to search orphans"}
                    </div>
                  )}
                </div>
              </div>

              {/* Start Year */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Start Year *
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                >
                  {Array.from({ length: 5 }, (_, i) => currentYear - 2 + i).map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              {/* Start Month */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Start Month *
                </label>
                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                >
                  {months.map((m, i) => (
                    <option key={i} value={i + 1}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Payment Frequency */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Payment Frequency *
                </label>
                <select
                  value={paymentFrequency}
                  onChange={(e) => setPaymentFrequency(e.target.value as "monthly" | "quarterly" | "annual")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="annual">Annual</option>
                </select>
              </div>

              {/* Monthly Amount */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Monthly Amount ($) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                    placeholder="150"
                  />
                </div>
                <p className="text-xs text-[var(--color-text-muted)] mt-2">
                  Suggested monthly amount: $150 - $250
                </p>
                {errors.amount && <p className="text-xs text-red-500 mt-2">{errors.amount}</p>}
              </div>

              {/* Status */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "active" | "pending" | "completed" | "cancelled")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {(errors.sponsor || errors.orphan) && (
                <p className="text-xs text-red-500">
                  {errors.sponsor || errors.orphan}
                </p>
              )}
              {submitError && (
                <p className="text-xs text-red-500">{submitError}</p>
              )}

              {/* Summary */}
              <div className="bg-[var(--color-success)]/5 border border-[var(--color-success)]/20 rounded-2xl p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--color-text-muted)]">Start Date:</span>
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {months[parseInt(month) - 1]} {year}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--color-text-muted)]">Monthly Amount:</span>
                    <span className="text-lg font-semibold text-[var(--color-success)]">${amount}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h4 className="font-semibold text-[var(--color-text-primary)] mb-2">
                Sponsorship Created Successfully!
              </h4>
              <p className="text-sm text-[var(--color-text-muted)]">
                The sponsorship will start in {months[parseInt(month) - 1]} {year}
              </p>
            </motion.div>
          )}
        </div>

        {/* Modal Footer */}
        {!submitted && (
          <div className="p-6 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="px-6 py-3 rounded-2xl bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-border)] transition-all duration-200"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={createSponsorship.isPending}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Heart className="w-4 h-4" />
              {createSponsorship.isPending ? "Creating..." : "Create Sponsorship"}
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
