import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "../../components/organisms";
import { AppLayout } from "../../components/templates";
import { useAuth } from "../../contexts/AuthContext";
import { useCategories } from "../../contexts/CategoriesContext";

interface WorkspaceLayoutProps {
  header: ReactNode;
  children: ReactNode;
  narrow?: boolean;
}

export function WorkspaceLayout({ header, children, narrow }: WorkspaceLayoutProps) {
  const { user, logout } = useAuth();
  const { categories } = useCategories();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  if (!user) return null;

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout().catch(() => {});
    navigate("/login", { replace: true });
  };

  return (
    <AppLayout
      narrow={narrow}
      header={header}
      sidebar={
        <Sidebar user={user} categories={categories} onLogout={handleLogout} loggingOut={loggingOut} />
      }
    >
      {children}
    </AppLayout>
  );
}
