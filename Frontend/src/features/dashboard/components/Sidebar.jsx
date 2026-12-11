import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Overview", end: true },
  { to: "/dashboard/projects", label: "Projects" },
  { to: "/dashboard/tasks", label: "Tasks" },
  { to: "/dashboard/documents", label: "Documents" },
  { to: "/dashboard/settings", label: "Settings" },
];

const Sidebar = () => (
  <aside className="dash-sidebar">

    <div className="dash-brand">
      <img src="/logo.png" alt="TeamFlow Logo" />
      <span>TeamFlow</span>
    </div>

    <nav>
      {links.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `dash-link${isActive ? " active" : ""}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  </aside>
);

export default Sidebar;