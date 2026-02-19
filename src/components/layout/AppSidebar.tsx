import { NavLink, useLocation } from "react-router-dom";
import { Crosshair, ScrollText, Users, Settings, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME, APP_SUBTITLE, APP_VERSION, ROUTES } from "@/config/constants";

const navItems = [
  { title: "Predictions", path: ROUTES.PREDICTIONS, icon: Crosshair },
  { title: "History", path: ROUTES.HISTORY, icon: ScrollText },
  { title: "Fighter Profiles", path: ROUTES.FIGHTERS, icon: Users },
  { title: "Admin", path: ROUTES.ADMIN, icon: Settings },
];

export function AppSidebar() {
  const location = useLocation();

  return (
    <aside className="w-60 min-h-screen bg-sidebar border-r border-sidebar-border flex flex-col shrink-0">
      {/* Brand */}
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
            <Swords className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-sidebar-accent-foreground tracking-tight">{APP_NAME}</h1>
            <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{APP_SUBTITLE}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className={cn("w-4 h-4", isActive && "text-primary")} />
              <span>{item.title}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
          Arena v{APP_VERSION} • Internal
        </p>
      </div>
    </aside>
  );
}
