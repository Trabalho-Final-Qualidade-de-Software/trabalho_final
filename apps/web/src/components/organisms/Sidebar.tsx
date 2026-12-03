import { Link } from "react-router-dom";
import type { CategoryWithStats, User } from "../../types/api";
import { Avatar, Button, Dot, Icon, Logo, ThemeToggle } from "../atoms";
import { NavItem } from "../molecules";

interface SidebarProps {
  user: User;
  categories: CategoryWithStats[];
  onLogout: () => void;
  loggingOut?: boolean;
}

export function Sidebar({ user, categories, onLogout, loggingOut }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <Logo />
      </div>

      <nav aria-label="Principal">
        <NavItem to="/" end leading={<Icon name="list" />}>
          Tarefas
        </NavItem>
        <NavItem to="/categorias" leading={<Icon name="grid" />}>
          Categorias
        </NavItem>
      </nav>

      {categories.length > 0 && (
        <nav className="sidebar__section" aria-label="Atalhos de categorias">
          <span className="sidebar__title">Categorias</span>
          {categories.map((category) => (
            <Link key={category.id} className="nav-item" to={`/?categoria=${category.id}`}>
              <Dot color={category.color} />
              {category.name}
              <span className="nav-item__count">{category.taskCount}</span>
            </Link>
          ))}
        </nav>
      )}

      <div className="sidebar__user">
        <Avatar name={user.name} />
        <span className="sidebar__user-name" title={user.email}>
          {user.name}
        </span>
        <ThemeToggle compact />
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          icon="logout"
          aria-label="Sair"
          title="Sair"
          loading={loggingOut}
          onClick={onLogout}
        />
      </div>
    </aside>
  );
}
