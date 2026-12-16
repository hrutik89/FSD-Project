import {
  LayoutDashboard,
  ClipboardCheck,
  Users,
  GraduationCap,
  School,
  BarChart3,
  Settings,
  UsersRound,
  Menu,
  LogOut,
} from "lucide-react";

import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getUser, clearSession } from "../api";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { name: "Attendance", icon: ClipboardCheck, path: "/attendance" },
  { name: "Students", icon: Users, path: "/students" },
  { name: "Classes", icon: School, path: "/classes" },
  {
    name: "Teachers",
    icon: GraduationCap,
    path: "/teachers",
    adminOnly: true,
  },
  { name: "Analytics", icon: BarChart3, path: "/analytics", roles: ["admin", "headmaster", "teacher"] },
  { name: "User Management", icon: UsersRound, path: "/users", adminOnly: true },
  { name: "Settings", icon: Settings, path: "/settings" },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser() || {};

  const currentPage =
    menuItems.find((item) => item.path === location.pathname)?.name ||
    "Dashboard";

  const logout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  const initials = (user.name || "U")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <School size={23} />
          </div>

          <div>
            <h2>SmartAttend</h2>
            <span>Rural Education</span>
          </div>
        </div>

        <div className="sidebar-section-title">MAIN MENU</div>

        <nav className="sidebar-nav">
          {menuItems
            .filter(
              (item) =>
                (!item.adminOnly || user.role === "admin") && (!item.roles || item.roles.includes(user.role))
            )
            .map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    isActive ? "nav-item active" : "nav-item"
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
        </nav>

        <div className="sidebar-bottom">
          <div className="school-info">
            <div className="school-avatar">
              <School size={18} />
            </div>

            <div>
              <strong>SmartAttend Rural</strong>
              <span>{user.role || "User"}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button className="menu-button" aria-label="Menu">
              <Menu size={20} />
            </button>

            <div className="breadcrumb">
              <span>Pages</span>
              <strong>/ {currentPage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="profile-menu">
              <div className="profile-avatar">{initials}</div>

              <div className="profile-details">
                <strong>{user.name || "User"}</strong>
                <span>{user.role || "Account"}</span>
              </div>
            </div>

            <button
              className="logout-button"
              onClick={logout}
              title="Sign out"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}