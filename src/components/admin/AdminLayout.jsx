import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  BarChart3,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  SearchCheck,
  Settings,
  Sun,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "analytics", label: "Analytics", icon: Activity },
  { id: "leads", label: "Leads & CRM", icon: Inbox },
  { id: "blogs", label: "Blog CMS", icon: FileText },
  { id: "pages", label: "Site Pages", icon: Globe },
  { id: "seo", label: "SEO Console", icon: SearchCheck },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "settings", label: "Settings & Team", icon: Settings },
];

export default function AdminLayout({
  activeTab,
  onSelectTab,
  darkMode,
  onToggleDark,
  onSync,
  syncing,
  onNewBlog,
  userEmail,
  userRole,
  onSignOut,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (id) => {
    onSelectTab(id);
    setDrawerOpen(false);
  };

  const bg = darkMode ? "bg-[#0A0A0A] text-white" : "bg-[#F6F6F6] text-ink";
  const sidebarCls = darkMode
    ? "border-white/10 bg-[#111111] text-white"
    : "border-neutral-200 bg-white text-ink";
  const topbarCls = darkMode
    ? "border-white/10 bg-[#111111]/95 text-white"
    : "border-neutral-200 bg-white/95 text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const ghostBtn = darkMode
    ? "border-white/15 bg-white/5 text-white/85 hover:border-accent/60 hover:text-accent"
    : "border-neutral-200 bg-white text-ink hover:border-accent hover:text-accentDark";

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-inherit px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5" title="Open live website">
          <img
            src={darkMode ? "/logo-light.png" : "/logo.png"}
            alt="Inforag Technology"
            className="h-8 w-auto object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="grid h-8 w-8 place-items-center rounded-lg border border-inherit lg:hidden"
        >
          <X size={16} />
        </button>
      </div>

      <div className="px-3 pt-4">
        <button
          type="button"
          onClick={() => {
            onNewBlog();
            setDrawerOpen(false);
          }}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-accentDark hover:text-white"
        >
          <Plus size={15} strokeWidth={2.5} />
          New Blog
        </button>
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Admin sections">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                active
                  ? "bg-accent/15 text-accent ring-1 ring-accent/30"
                  : darkMode
                    ? "text-white/70 hover:bg-white/5 hover:text-white"
                    : "text-neutral-600 hover:bg-mist hover:text-ink"
              }`}
            >
              <Icon size={17} className={active ? "text-accent" : ""} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-inherit p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{userEmail || "Admin"}</p>
            <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
              {userRole === "super_admin" ? "Super Admin" : "Editor"}
            </p>
          </div>
          <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-emerald-500" title="Connected" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition-colors ${ghostBtn}`}
          >
            <ExternalLink size={12} />
            Live Site
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-semibold transition-colors ${ghostBtn}`}
          >
            <LogOut size={12} />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-admin-theme={darkMode ? "dark" : "light"}
      className={`min-h-screen transition-colors duration-200 ${bg} ${darkMode ? "dark" : ""}`}
    >
      {/* Desktop Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 hidden w-60 border-r lg:block ${sidebarCls}`}>
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close drawer backdrop"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />
          <aside className={`relative z-10 h-full w-72 max-w-[85vw] border-r shadow-2xl ${sidebarCls}`}>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        <header className={`sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6 ${topbarCls}`}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className={`grid h-9 w-9 place-items-center rounded-xl border lg:hidden ${ghostBtn}`}
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-2">
              <BarChart3 size={16} className="hidden text-accent sm:block" />
              <h1 className="text-sm font-semibold tracking-tight sm:text-base">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSync}
              disabled={syncing}
              title="Refresh data from Supabase"
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-60 ${ghostBtn}`}
            >
              <RefreshCw size={13} className={syncing ? "animate-spin text-accent" : ""} />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <button
              type="button"
              onClick={onToggleDark}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors ${ghostBtn}`}
            >
              {darkMode ? <Sun size={15} className="text-accent" /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              onClick={onNewBlog}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-accent px-3 text-[11px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-accentDark hover:text-white lg:hidden"
            >
              <Plus size={13} strokeWidth={2.5} />
              New
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
