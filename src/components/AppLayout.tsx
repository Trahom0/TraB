import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { useToast } from "../context/ToastContext";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function AppLayout() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleNavigate = (itemId: string, subItemId?: string) => {
    switch (itemId) {
      case "dashboard":
        navigate("/");
        break;
      case "user-management":
        navigate("/users");
        break;
      case "orphan-management":
        if (subItemId === "guardians") {
          navigate("/guardians");
        } else {
          navigate("/orphans");
        }
        break;
      case "sponsorship":
        if (subItemId === "sponsors") {
          navigate("/sponsors");
        } else if (subItemId === "sponsorships") {
          navigate("/sponsorships");
        } else if (subItemId === "transactions") {
          navigate("/transactions");
        } else {
          showToast("This section is not available yet", "info");
        }
        break;
      default:
        showToast("This section is not available yet", "info");
        break;
    }
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fafbfc] via-[#f5f7f9] to-[#f0f4f8] p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1800px] mx-auto">
        <div className="md:hidden mb-4">
          <div className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-3 shadow-[var(--shadow-card)]">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-primary)] shadow-sm transition hover:border-[var(--color-success)]"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 bg-transparent border-0 shadow-none">
                <Sidebar
                  onNavigate={handleNavigate}
                  className="h-full rounded-none border-0 shadow-none"
                />
              </SheetContent>
            </Sheet>
            <div className="text-sm font-semibold text-[var(--color-text-primary)]">
              Trahom Dashboard
            </div>
            <div className="h-10 w-10" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 items-start md:grid-cols-[clamp(220px,22vw,280px)_minmax(0,1fr)]">
          <div className="hidden md:block">
            <Sidebar onNavigate={handleNavigate} />
          </div>
          <div className="space-y-6 min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
