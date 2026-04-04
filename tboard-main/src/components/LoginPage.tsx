import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { LogIn, Heart, ShieldCheck } from "lucide-react";
import { authService } from "../services/auth";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await authService.login({ email, password });
      navigate("/");
    } catch (err) {
      setError("Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fafbfc] via-[#f5f7f9] to-[#f0f4f8] flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-24 h-72 w-72 rounded-full bg-[var(--color-success)] opacity-20 blur-3xl" />
        <div className="absolute -bottom-24 -left-28 h-80 w-80 rounded-full bg-[var(--color-primary-light)] opacity-25 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-[420px] max-w-[92vw]"
      >
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-3xl shadow-[var(--shadow-card)] backdrop-blur-sm p-8 sm:p-10">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center gap-4 mb-6"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center shadow-[var(--shadow-glass)]">
              <Heart className="w-7 h-7 text-white" fill="white" />
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Trahom</p>
              <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">
                Welcome back
              </h2>
            </div>
          </motion.div>

          <p className="text-[var(--color-text-secondary)] mb-6">
            Secure access to Trahom Dashboard.
          </p>

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="space-y-5"
          >
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--color-success)] text-white py-3 font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              {loading ? "Signing in..." : "Sign In"}
            </motion.button>
          </motion.form>

          <div className="mt-6 flex items-center justify-center gap-3 text-xs text-[var(--color-text-muted)]">
            <div className="flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2 border border-[var(--color-border)]">
              <ShieldCheck className="w-4 h-4 text-[var(--color-success)]" />
              Protected sessions
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
