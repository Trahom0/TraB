import { Navigate, Outlet } from "react-router-dom";
import { authService } from "../services/auth";

interface ProtectedRouteProps {
  requiredPermissions?: string[];
}

const isAuthEnabled = import.meta.env.VITE_AUTH_ENABLED !== "false";

export function ProtectedRoute({ requiredPermissions }: ProtectedRouteProps) {
  if (!isAuthEnabled) return <Outlet />;

  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getUser();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredPermissions && user) {
    const hasPermission = requiredPermissions.some((permission) => user.permissions.includes(permission));
    if (!hasPermission) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <Outlet />;
}
