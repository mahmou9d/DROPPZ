import IsLoading from "@/components/IsLoading";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  adminOnly = true,
  redirectTo = "/",
}) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const router = useNavigate();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      router(redirectTo, { replace: true });
      return;
    }

    if (adminOnly && !isAdmin) {
      router("/", { replace: true });
    }
  }, [
    isAuthenticated,
    isAdmin,
    isLoading,
    adminOnly,
    redirectTo,
    router,
  ]);

  if (isLoading) {
    return <IsLoading />;
  }

  if (!isAuthenticated) return null;
  if (adminOnly && !isAdmin) return null;

  return <>{children}</>;
};
