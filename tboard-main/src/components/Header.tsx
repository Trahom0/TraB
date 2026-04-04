import { motion } from "motion/react";
import { Bell, User, LogOut } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function Header() {
  const { language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const user = authService.getUser();

  return (
    <motion.div
      initial={{ opacity: 0, y: -30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative z-[200] bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--color-border)] mb-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 className="text-[var(--color-text-secondary)] mb-1">
            Welcome back,
          </h2>
          <h1 className="text-[var(--color-text-primary)]">
            Trahom Dashboard
          </h1>
        </motion.div>
        
        <motion.div 
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <motion.button
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-11 h-11 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-success)]/10 hover:text-[var(--color-success)] transition-colors duration-200"
          >
            <Bell className="w-5 h-5" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={toggleLanguage}
            className="w-11 h-11 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-success)]/10 hover:text-[var(--color-success)] transition-colors duration-200"
            aria-label="Toggle language"
            title={language === "en" ? "Switch to Arabic" : "Switch to English"}
          >
            <span className="text-xs font-semibold tracking-wide">{language === "en" ? "EN" : "AR"}</span>
          </motion.button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="w-11 h-11 rounded-full bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center text-white"
                aria-haspopup="menu"
              >
                <User className="w-5 h-5" />
              </motion.button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="z-[999] w-56 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-[var(--shadow-card)] backdrop-blur-sm p-0 overflow-hidden"
            >
              <DropdownMenuLabel className="px-4 py-3 text-left">
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {user?.name || "Profile"}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">{user?.email || ""}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[var(--color-divider)]" />
              <DropdownMenuItem
                onSelect={() => navigate("/profile")}
                className="px-4 py-3 rounded-none text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                <User className="w-4 h-4" />
                View Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={async () => {
                  await authService.logout();
                  navigate("/login");
                }}
                className="px-4 py-3 rounded-none text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default Header;
