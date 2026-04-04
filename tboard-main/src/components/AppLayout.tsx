import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { useToast } from "../context/ToastContext";

export function AppLayout() {
  const navigate = useNavigate();
  const { showToast } = useToast();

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

  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fafbfc] via-[#f5f7f9] to-[#f0f4f8] p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1800px] mx-auto">
        <div
          className="grid gap-4 items-start"
          style={{ gridTemplateColumns: "clamp(220px, 22vw, 280px) minmax(0, 1fr)" }}
        >
          <Sidebar onNavigate={handleNavigate} />
          <div className="space-y-6 min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
