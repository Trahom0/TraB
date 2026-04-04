import { motion } from "motion/react";
import { UserPlus, CheckCircle, Heart, DollarSign, Calendar, User, Search } from "lucide-react";
import { useState } from "react";

// Create Sponsor Modal
export function CreateSponsorModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 2000);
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
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Enter sponsor's full name"
                />
              </div>

              {/* Email Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="sponsor@example.com"
                />
              </div>

              {/* Phone Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="+1 555 123 4567"
                />
              </div>

              {/* Country Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Country *
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="United States"
                />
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
                Sponsor Created Successfully!
              </h4>
              <p className="text-sm text-[var(--color-text-muted)]">
                {name} has been added to the system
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
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200"
            >
              <UserPlus className="w-4 h-4" />
              Create Sponsor
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// Create Sponsorship Modal
export function CreateSponsorshipModal({ onClose, sponsorName, orphanId }: { onClose: () => void; sponsorName?: string; orphanId?: string }) {
  const currentYear = new Date().getFullYear();
  const [selectedOrphan, setSelectedOrphan] = useState(orphanId || "");
  const [selectedSponsor, setSelectedSponsor] = useState(sponsorName || "");
  const [year, setYear] = useState(currentYear.toString());
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString());
  const [amount, setAmount] = useState("150");
  const [submitted, setSubmitted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const availableOrphans: { id: string; name: string; age: number }[] = [];

  const availableSponsors: { id: string; name: string; country: string; email: string }[] = [];

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Filter orphans based on search query
  const filteredOrphans = availableOrphans.filter(orphan => {
    const query = searchQuery.toLowerCase();
    return (
      orphan.name.toLowerCase().includes(query) ||
      orphan.id.toLowerCase().includes(query) ||
      orphan.age.toString().includes(query)
    );
  });

  // Filter sponsors based on search query
  const filteredSponsors = availableSponsors.filter(sponsor => {
    const query = searchQuery.toLowerCase();
    return (
      sponsor.name.toLowerCase().includes(query) ||
      sponsor.id.toLowerCase().includes(query) ||
      sponsor.country.toLowerCase().includes(query) ||
      sponsor.email.toLowerCase().includes(query)
    );
  });

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 2000);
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
                {sponsorName ? `For ${sponsorName}` : "Add a new sponsorship"}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {!submitted ? (
            <>
              {/* Conditional: Show Select Sponsor when orphanId is provided */}
              {orphanId ? (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-3">
                    Select Sponsor *
                  </label>
                  {/* Search Input */}
                  <div className="relative mb-3">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                      placeholder="Search by name, ID, email, or country..."
                    />
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                    {filteredSponsors.length > 0 ? (
                      filteredSponsors.map((sponsor) => (
                        <button
                          key={sponsor.id}
                          onClick={() => setSelectedSponsor(sponsor.name)}
                          className={`w-full px-4 py-3 rounded-2xl border-2 transition-all duration-200 text-left ${
                            selectedSponsor === sponsor.name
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
                                {sponsor.id} • {sponsor.country}
                              </div>
                            </div>
                            {selectedSponsor === sponsor.name && (
                              <CheckCircle className="w-5 h-5 text-[var(--color-success)]" />
                            )}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="text-center py-6 text-[var(--color-text-muted)]">
                        No sponsors found matching "{searchQuery}"
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-3">
                    Select Orphan *
                  </label>
                  {/* Search Input */}
                  <div className="relative mb-3">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                      placeholder="Search by name, ID, or age..."
                    />
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                    {filteredOrphans.length > 0 ? (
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
                        No orphans found matching "{searchQuery}"
                      </div>
                    )}
                  </div>
                </div>
              )}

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
              </div>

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
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200"
            >
              <Heart className="w-4 h-4" />
              Create Sponsorship
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
