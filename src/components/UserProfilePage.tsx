import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Camera, Save } from "lucide-react";
import { api } from "../services/api";
import { authService } from "../services/auth";
import { useToast } from "../context/ToastContext";

export function UserProfilePage() {
  const { showToast } = useToast();
  const cachedUser = authService.getUser();

  const [name, setName] = useState(cachedUser?.name || "");
  const [email, setEmail] = useState(cachedUser?.email || "");
  const [photoUrl, setPhotoUrl] = useState(cachedUser?.photoUrl || "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .getProfile()
      .then((user) => {
        if (!mounted) return;
        setName(user.name);
        setEmail(user.email);
        setPhotoUrl(user.photoUrl || "");
        authService.setUser(user);
      })
      .catch(() => {
        showToast("Unable to load profile data", "error");
      });

    return () => {
      mounted = false;
    };
  }, [showToast]);

  const initials = useMemo(() => {
    const parts = name.trim().split(" ");
    if (parts.length === 0) return "T";
    const first = parts[0]?.[0] || "";
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : "";
    return `${first}${last}`.toUpperCase() || "T";
  }, [name]);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const handlePhotoUpload = async () => {
    if (!photoFile) return;
    setPhotoLoading(true);
    try {
      const updated = await api.updateProfilePhoto(photoFile);
      authService.setUser(updated);
      setPhotoUrl(updated.photoUrl || "");
      setPhotoFile(null);
      showToast("Profile photo updated", "success");
    } catch (error: any) {
      showToast(error?.message || "Failed to upload photo", "error");
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload: {
        name: string;
        email: string;
        current_password?: string;
        password?: string;
        password_confirmation?: string;
      } = { name, email };

      if (currentPassword || newPassword || confirmPassword) {
        payload.current_password = currentPassword;
        payload.password = newPassword;
        payload.password_confirmation = confirmPassword;
      }

      const updated = await api.updateProfile(payload);
      authService.setUser(updated);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Profile updated", "success");
    } catch (error: any) {
      showToast(error?.message || "Unable to update profile", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-[var(--color-text-secondary)] mb-2">Account</h2>
        <h1 className="text-[var(--color-text-primary)] mb-2">Profile</h1>
        <p className="text-[var(--color-text-secondary)]">
          Update your personal details and security settings.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-3xl p-6 shadow-[var(--shadow-card)]"
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="h-20 w-20 rounded-3xl bg-[var(--color-bg-secondary)] flex items-center justify-center overflow-hidden text-2xl font-semibold text-[var(--color-text-primary)]">
                {photoUrl ? (
                  <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-[var(--color-success)] text-white flex items-center justify-center shadow-[var(--shadow-soft)] cursor-pointer">
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
              </label>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{name || "Your Name"}</h3>
              <p className="text-sm text-[var(--color-text-muted)]">{email || "you@example.com"}</p>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handlePhotoUpload}
              disabled={!photoFile || photoLoading}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--color-success)]/10 text-[var(--color-success)] px-4 py-2 text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200 disabled:opacity-60"
            >
              {photoLoading ? "Uploading..." : "Upload Photo"}
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4 text-sm text-[var(--color-text-secondary)]">
            Recommended size: 400x400px. JPG or PNG. Max 5MB.
          </div>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-3xl p-6 shadow-[var(--shadow-card)] space-y-6"
        >
          <div>
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">
              Personal Details
            </h3>
            <p className="text-sm text-[var(--color-text-muted)]">
              Keep your name and contact email up to date.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--color-border)]">
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">
              Change Password
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] mb-4">
              Leave blank if you do not want to update your password.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Current password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="New password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Confirm password"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--color-success)] text-white px-6 py-3 font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
