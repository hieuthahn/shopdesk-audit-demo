import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function RequireAuth({ children, staffOnly = false }: { children: ReactNode; staffOnly?: boolean }) {
  const { loading, session, profile } = useAuth();
  const location = useLocation();

  if (loading) return <p className="muted page">Loading...</p>;
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (staffOnly && profile?.role !== "staff") {
    return <p className="error page">This page is for staff only.</p>;
  }
  return <>{children}</>;
}
