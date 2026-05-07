import { useLocation, Link } from "wouter";
import type { AuthUser } from "@workspace/api-client-react";
import { LogoWordmark } from "@/components/Logo";

interface NavItem {
  path: string;
  icon: string;
  label: string;
  group?: string;
}

const NAV: NavItem[] = [
  { path: "/", icon: "🏠", label: "Home", group: "main" },
  { path: "/script", icon: "✍️", label: "Script Writer", group: "ai" },
  { path: "/seo", icon: "🔍", label: "Title & SEO", group: "ai" },
  { path: "/hook", icon: "🎣", label: "Hook Generator", group: "ai" },
  { path: "/thumbnail", icon: "🖼️", label: "Thumbnail Ideas", group: "ai" },
  { path: "/replies", icon: "💬", label: "Comment Replies", group: "ai" },
  { path: "/library", icon: "📚", label: "Scripts Library", group: "library" },
  { path: "/ideas", icon: "💡", label: "Ideas Bank", group: "library" },
  { path: "/deals", icon: "🤝", label: "Brand Deals", group: "library" },
  { path: "/checklist", icon: "✅", label: "Upload Checklist", group: "library" },
  { path: "/profile", icon: "👤", label: "Profile", group: "settings" },
];

const BOTTOM_NAV = [
  { path: "/", icon: "🏠", label: "Home" },
  { path: "/script", icon: "✍️", label: "Script" },
  { path: "/library", icon: "📚", label: "Library" },
  { path: "/ideas", icon: "💡", label: "Ideas" },
  { path: "/profile", icon: "👤", label: "Profile" },
];

interface Props {
  children: React.ReactNode;
  user: AuthUser | null;
  logout: () => void;
}

export default function Layout({ children, user, logout }: Props) {
  const [location] = useLocation();

  const isActive = (path: string) =>
    path === "/" ? location === "/" : location.startsWith(path);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar — desktop only */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border shrink-0">
        {/* Logo */}
        <div className="flex items-center px-5 py-4 border-b border-sidebar-border">
          <LogoWordmark iconSize={34} />
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          <NavGroup label="OVERVIEW" items={NAV.filter(n => n.group === "main")} isActive={isActive} />
          <div className="pt-3">
            <NavGroup label="AI TOOLS" items={NAV.filter(n => n.group === "ai")} isActive={isActive} />
          </div>
          <div className="pt-3">
            <NavGroup label="LIBRARY" items={NAV.filter(n => n.group === "library")} isActive={isActive} />
          </div>
          <div className="pt-3">
            <NavGroup label="ACCOUNT" items={NAV.filter(n => n.group === "settings")} isActive={isActive} />
          </div>
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-sidebar-accent transition-colors">
            <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-sm font-bold shrink-0">
              {user?.firstName?.[0] ?? user?.email?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-foreground truncate">
                {user?.firstName ? `${user.firstName} ${user.lastName ?? ""}`.trim() : "Creator"}
              </div>
              <div className="text-xs text-muted-foreground truncate">{user?.email ?? ""}</div>
            </div>
            <button
              onClick={logout}
              title="Sign out"
              className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto pb-20 md:pb-0">
          {children}
        </div>
      </main>

      {/* Bottom nav — mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-sidebar border-t border-sidebar-border z-50 flex">
        {BOTTOM_NAV.map(item => (
          <Link key={item.path} href={item.path} className={`flex-1 flex flex-col items-center justify-center py-3 gap-0.5 transition-colors ${isActive(item.path) ? "text-primary" : "text-muted-foreground"}`}>
            <span className="text-lg leading-none">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

function NavGroup({ label, items, isActive }: { label: string; items: NavItem[]; isActive: (p: string) => boolean }) {
  return (
    <>
      <div className="px-3 mb-1.5">
        <span className="text-[10px] font-semibold tracking-widest text-muted-foreground">{label}</span>
      </div>
      {items.map(item => (
        <Link
          key={item.path}
          href={item.path}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
            isActive(item.path)
              ? "bg-primary/15 text-primary border border-primary/20"
              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground"
          }`}
        >
          <span className="text-base leading-none">{item.icon}</span>
          <span>{item.label}</span>
        </Link>
      ))}
    </>
  );
}
