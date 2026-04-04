import { motion } from "motion/react";
import { Users, Heart, DollarSign, Briefcase, Activity, LayoutDashboard, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { cn } from "./ui/utils";

interface SubItem {
  id: string;
  label: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  subItems?: SubItem[];
}

interface SidebarProps {
  onNavigate?: (itemId: string, subItemId?: string) => void;
  className?: string;
}

const navItems: NavItem[] = [
  { 
    id: "dashboard", 
    label: "Dashboard", 
    icon: LayoutDashboard,
    subItems: [
      { id: "overview", label: "Overview" },
      { id: "analytics", label: "Analytics" },
      { id: "reports", label: "Reports" },
    ]
  },
  { 
    id: "user-management", 
    label: "User Management", 
    icon: Users,
  },
  { 
    id: "orphan-management", 
    label: "Orphan Management", 
    icon: Heart,
    subItems: [
      { id: "orphans", label: "Orphans" },
      { id: "guardians", label: "Guardians" },
    ]
  },
  { 
    id: "sponsorship", 
    label: "Sponsorship", 
    icon: DollarSign,
    subItems: [
      { id: "sponsors", label: "Sponsors" },
      { id: "sponsorships", label: "Sponsorships" },
      { id: "transactions", label: "Transactions" },
      { id: "reports", label: "Reports" },
    ]
  },
  { 
    id: "programs", 
    label: "Programs", 
    icon: Briefcase,
    subItems: [
      { id: "education", label: "Education" },
      { id: "vocational", label: "Vocational Training" },
      { id: "recreation", label: "Recreation" },
      { id: "counseling", label: "Counseling" },
      { id: "schedule", label: "Schedule" },
    ]
  },
  { 
    id: "healthcare", 
    label: "Healthcare", 
    icon: Activity,
    subItems: [
      { id: "checkups", label: "Health Checkups" },
      { id: "vaccination", label: "Vaccination Records" },
      { id: "medical-history", label: "Medical History" },
      { id: "appointments", label: "Appointments" },
      { id: "prescriptions", label: "Prescriptions" },
    ]
  },
];

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const [activeItem, setActiveItem] = useState("dashboard");
  const [expandedItems, setExpandedItems] = useState<string[]>(["dashboard"]);
  const [activeSubItem, setActiveSubItem] = useState("overview");
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    if (path === "/" || path.startsWith("/dashboard")) {
      setActiveItem("dashboard");
      setActiveSubItem("overview");
      setExpandedItems((prev) => (prev.includes("dashboard") ? prev : [...prev, "dashboard"]));
      return;
    }
    if (path.startsWith("/users")) {
      setActiveItem("user-management");
      return;
    }
    if (path.startsWith("/orphans")) {
      setActiveItem("orphan-management");
      setActiveSubItem("orphans");
      setExpandedItems((prev) => (prev.includes("orphan-management") ? prev : [...prev, "orphan-management"]));
      return;
    }
    if (path.startsWith("/guardians")) {
      setActiveItem("orphan-management");
      setActiveSubItem("guardians");
      setExpandedItems((prev) => (prev.includes("orphan-management") ? prev : [...prev, "orphan-management"]));
      return;
    }
    if (path.startsWith("/sponsors")) {
      setActiveItem("sponsorship");
      setActiveSubItem("sponsors");
      setExpandedItems((prev) => (prev.includes("sponsorship") ? prev : [...prev, "sponsorship"]));
      return;
    }
    if (path.startsWith("/sponsorships")) {
      setActiveItem("sponsorship");
      setActiveSubItem("sponsorships");
      setExpandedItems((prev) => (prev.includes("sponsorship") ? prev : [...prev, "sponsorship"]));
      return;
    }
    if (path.startsWith("/transactions")) {
      setActiveItem("sponsorship");
      setActiveSubItem("transactions");
      setExpandedItems((prev) => (prev.includes("sponsorship") ? prev : [...prev, "sponsorship"]));
      return;
    }
  }, [location.pathname]);

  const toggleExpand = (itemId: string) => {
    // If item has no subItems, navigate directly
    const item = navItems.find(navItem => navItem.id === itemId);
    if (!item?.subItems) {
      setActiveItem(itemId);
      if (onNavigate) {
        onNavigate(itemId);
      }
      return;
    }
    
    // Otherwise, toggle expand for items with subItems
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
    setActiveItem(itemId);
  };

  const handleSubItemClick = (itemId: string, subItemId: string) => {
    setActiveSubItem(subItemId);
    if (onNavigate) {
      onNavigate(itemId, subItemId);
    }
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={cn(
        "bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)] flex flex-col",
        "sticky top-8 h-[calc(100vh-4rem)] self-start",
        className,
      )}
    >
      <motion.div 
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <div 
            className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center"
          >
            <Heart className="w-5 h-5 text-white" fill="white" />
          </div>
          <div>
            <h3 className="font-semibold text-[var(--color-text-primary)]">
              Trahom
            </h3>
            <p className="text-xs text-[var(--color-text-muted)]">
              Management
            </p>
          </div>
        </div>
      </motion.div>

      <nav className="space-y-1 flex-1 overflow-y-auto pr-2 -mr-2">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isExpanded = expandedItems.includes(item.id);
          const isActive = activeItem === item.id;

          return (
            <div key={item.id}>
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 + index * 0.05, type: "spring" }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleExpand(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? "bg-[var(--color-text-primary)] text-white shadow-[var(--shadow-card)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: isActive ? [0, 10, -10, 0] : 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <Icon
                      className={`w-5 h-5 ${isActive ? "text-white" : ""}`}
                      strokeWidth={1.5}
                    />
                  </motion.div>
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
                {item.subItems && (
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
                  >
                    <ChevronDown
                      className={`w-4 h-4 ${isActive ? "text-white" : ""}`}
                      strokeWidth={1.5}
                    />
                  </motion.div>
                )}
              </motion.button>

              {/* Sub Items */}
              {isExpanded && item.subItems && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, type: "spring" }}
                  className="mt-1 ml-4 space-y-1 overflow-hidden"
                >
                  {item.subItems.map((subItem, subIndex) => {
                    const isSubActive = activeSubItem === subItem.id;
                    return (
                      <motion.button
                        key={subItem.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: subIndex * 0.03, type: "spring" }}
                        whileHover={{ x: 6, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSubItemClick(item.id, subItem.id)}
                        className={`w-full text-left px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
                          isSubActive
                            ? "bg-[var(--color-success)]/10 text-[var(--color-success)] font-medium"
                            : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]"
                        }`}
                      >
                        {subItem.label}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </div>
          );
        })}
      </nav>

      <motion.div 
        className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-[var(--color-border)]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <motion.div 
          className="bg-gradient-to-br from-[var(--color-success)]/10 to-[var(--color-primary-dark)]/10 rounded-2xl p-4 border border-[var(--color-success)]/20"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-start gap-3 mb-3">
            <motion.div 
              className="w-8 h-8 rounded-full bg-[var(--color-success)]/20 flex items-center justify-center flex-shrink-0"
            >
              <Heart className="w-4 h-4 text-[var(--color-success)]" />
            </motion.div>
            <div>
              <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-1">
                Need Support?
              </p>
              <p className="text-xs text-[var(--color-text-secondary)] font-light leading-relaxed">
                Contact our team for assistance
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full py-2 px-3 rounded-full bg-[var(--color-success)] text-white text-xs font-medium shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            Get Help
          </motion.button>
        </motion.div>
      </motion.div>
      </motion.aside>
  );
}
