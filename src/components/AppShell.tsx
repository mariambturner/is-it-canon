import {
  AlertTriangle,
  Archive,
  BookOpen,
  Clock3,
  FileText,
  GitBranch,
  Home,
  Network,
  ScrollText,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useArchive } from "../data/ArchiveContext";

const navItems = [
  { to: "/worlds", label: "Worlds", icon: Home },
  { to: "/entities", label: "Entities", icon: Users },
  { to: "/sources", label: "Sources", icon: BookOpen },
  { to: "/claims", label: "Claims", icon: ScrollText },
  { to: "/canon-check", label: "Canon Check", icon: Sparkles },
  { to: "/contradictions", label: "Contradictions", icon: AlertTriangle },
  { to: "/graph", label: "Graph", icon: Network },
  { to: "/timeline", label: "Timeline", icon: Clock3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const { data, currentWorld, currentWorldId, setCurrentWorldId, worldClaims, worldEntities, worldContradictions } = useArchive();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Archive size={22} />
          </div>
          <div>
            <div className="brand-title">Is It Canon?</div>
            <div className="brand-subtitle">A continuity desk for unruly worlds.</div>
          </div>
        </div>
        <select
          className="world-select"
          value={currentWorldId ?? ""}
          onChange={(event) => {
            setCurrentWorldId(event.target.value || undefined);
            if (location.pathname === "/") navigate("/worlds");
          }}
        >
          <option value="">No world selected</option>
          {data.worlds.map((world) => (
            <option key={world.id} value={world.id}>
              {world.name}
            </option>
          ))}
        </select>
        <nav className="nav-list" aria-label="Archive">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className="nav-link">
                <Icon size={17} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <main className="main-column">
        <header className="top-bar">
          <div>
            <div className="top-title">{currentWorld?.name ?? "No world open"}</div>
            <div className="top-meta">
              {currentWorld?.logline ?? "Create a world, open the demo, or import a backup."}
            </div>
          </div>
          <div className="actions-row small muted">
            <span>
              <FileText size={14} /> {worldClaims.length} claims
            </span>
            <span>
              <GitBranch size={14} /> {worldEntities.length} entities
            </span>
            <span>
              <AlertTriangle size={14} /> {worldContradictions.filter((item) => item.status === "open").length} open
            </span>
          </div>
        </header>
        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

