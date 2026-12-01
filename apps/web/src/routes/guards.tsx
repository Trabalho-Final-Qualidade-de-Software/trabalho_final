import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spinner } from "../components/atoms";
import { CategoriesProvider } from "../contexts/CategoriesContext";
import { useAuth } from "../contexts/AuthContext";

function LoadingScreen() {
  return (
    <div className="loading loading--screen" role="status">
      <Spinner /> Carregando…
    </div>
  );
}

export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <LoadingScreen />;
  if (status === "anonymous") return <Navigate to="/login" replace state={{ from: location }} />;
  return (
    <CategoriesProvider>
      <Outlet />
    </CategoriesProvider>
  );
}

export function PublicOnlyRoute() {
  const { status } = useAuth();
  if (status === "loading") return <LoadingScreen />;
  if (status === "authenticated") return <Navigate to="/" replace />;
  return <Outlet />;
}
