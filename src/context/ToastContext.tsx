import { createContext, useContext, type ReactNode } from "react";
import { Toaster, toast } from "sonner";

interface ToastContextValue {
  showToast: (message: string, type?: "success" | "error" | "info") => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    if (type === "success") return toast.success(message);
    if (type === "error") return toast.error(message);
    return toast(message);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Toaster richColors position="top-right" />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
}
