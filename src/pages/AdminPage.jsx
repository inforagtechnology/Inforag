import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";
import {
  clearAdminCache,
  DEFAULT_SETTINGS,
  fetchAllAdminBlogs,
  fetchAnalyticsData,
  fetchAuditLogs,
  fetchLeads,
  fetchMediaLibrary,
  fetchSitePages,
  fetchSiteSettings,
  getAdminAccess,
  logAudit,
} from "../lib/adminApi.js";
import AdminLayout from "../components/admin/AdminLayout.jsx";
import DashboardOverview from "../components/admin/DashboardOverview.jsx";
import AnalyticsModule from "../components/admin/AnalyticsModule.jsx";
import LeadsModule from "../components/admin/LeadsModule.jsx";
import BlogCmsModule from "../components/admin/BlogCmsModule.jsx";
import SitePagesModule from "../components/admin/SitePagesModule.jsx";
import SeoConsoleModule from "../components/admin/SeoConsoleModule.jsx";
import EnterpriseModule from "../components/admin/EnterpriseModule.jsx";

const TAB_STORAGE_KEY = "ir_admin_active_tab";
const SUB_STORAGE_KEY = "ir_admin_active_sub";
const THEME_STORAGE_KEY = "ir_admin_theme";

const VALID_TABS = new Set(["dashboard", "analytics", "leads", "blogs", "pages", "seo", "media", "settings"]);

export default function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [session, setSession] = useState(null);
  const [access, setAccess] = useState(null);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) !== "light");
  const [syncing, setSyncing] = useState(false);
  const [openNewBlogSignal, setOpenNewBlogSignal] = useState(false);
  const [editBlogId, setEditBlogId] = useState(null);
  const [schemaMissing, setSchemaMissing] = useState(false);

  const [blogs, setBlogs] = useState([]);
  const [leads, setLeads] = useState([]);
  const [events, setEvents] = useState([]);
  const [crawlers, setCrawlers] = useState([]);
  const [pages, setPages] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [media, setMedia] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Always prevent search engines from indexing /admin
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Admin Console | Inforag Technology";
    let robots = document.head.querySelector('meta[name="robots"]');
    const createdRobots = !robots;
    const prevRobots = robots?.getAttribute("content") || "";
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");
    return () => {
      document.title = prevTitle;
      if (createdRobots) robots.remove();
      else if (prevRobots) robots.setAttribute("content", prevRobots);
    };
  }, []);

  // Resolve persisted tab & sub-tab from URL query params or sessionStorage
  const rawTab = searchParams.get("tab") || sessionStorage.getItem(TAB_STORAGE_KEY) || "dashboard";
  const activeTab = rawTab === "enterprise" ? "settings" : VALID_TABS.has(rawTab) ? rawTab : "dashboard";
  const activeSub = searchParams.get("sub") || sessionStorage.getItem(SUB_STORAGE_KEY) || "live";

  const setActiveTab = useCallback(
    (tab, sub = "") => {
      sessionStorage.setItem(TAB_STORAGE_KEY, tab);
      if (sub) sessionStorage.setItem(SUB_STORAGE_KEY, sub);
      const next = { tab };
      if (sub) next.sub = sub;
      setSearchParams(next, { replace: true });
    },
    [setSearchParams]
  );

  const setSubTab = useCallback(
    (sub) => {
      sessionStorage.setItem(SUB_STORAGE_KEY, sub);
      setSearchParams({ tab: activeTab, sub }, { replace: true });
    },
    [activeTab, setSearchParams]
  );

  useEffect(() => {
    if (!searchParams.get("tab")) {
      const next = { tab: activeTab };
      if (activeTab === "analytics" && activeSub) next.sub = activeSub;
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleDark = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      return next;
    });
  };

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_ev, nextSession) => {
      setSession(nextSession);
      setChecking(false);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setAccess(null);
      return undefined;
    }
    let active = true;
    getAdminAccess(session.user)
      .then((res) => {
        if (active) setAccess(res);
      })
      .catch((err) => {
        if (active) {
          setAccess({ allowed: false, role: null, profile: null });
          setLoginError(err.message);
        }
      });
    return () => {
      active = false;
    };
  }, [session]);

  const loadAll = useCallback(async (force = false) => {
    if (force) clearAdminCache();
    setSyncing(true);
    try {
      // Detect if extended schema migration has been run in Supabase
      supabase
        .from("site_settings")
        .select("id")
        .limit(1)
        .then(({ error: probeErr }) => {
          setSchemaMissing(Boolean(probeErr));
        })
        .catch(() => setSchemaMissing(true));

      const [b, l, a, p, s, m, au] = await Promise.all([
        fetchAllAdminBlogs().catch(() => []),
        fetchLeads().catch(() => []),
        fetchAnalyticsData(90).catch(() => ({ events: [], crawlers: [] })),
        fetchSitePages().catch(() => []),
        fetchSiteSettings().catch(() => DEFAULT_SETTINGS),
        fetchMediaLibrary().catch(() => []),
        fetchAuditLogs(100).catch(() => []),
      ]);
      setBlogs(b);
      setLeads(l);
      setEvents(a.events || []);
      setCrawlers(a.crawlers || []);
      setPages(p);
      setSettings(s);
      setMedia(m);
      setAuditLogs(au);
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (access?.allowed) loadAll(false);
  }, [access, loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginError(error.message);
    else await logAudit("auth.login", "auth", email);
    setLoginBusy(false);
  };

  const handleSignOut = async () => {
    await logAudit("auth.logout", "auth", session?.user?.email || "");
    await supabase.auth.signOut();
    clearAdminCache();
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink p-6 text-white">
        <div className="max-w-md rounded-3xl border border-white/15 bg-white/5 p-8 text-center">
          <Lock size={28} className="mx-auto text-accent" />
          <h1 className="mt-4 text-xl font-semibold">Supabase Not Configured</h1>
          <p className="mt-2 text-sm text-white/65">
            Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file.
          </p>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <ArrowLeft size={14} /> Back to site
          </Link>
        </div>
      </div>
    );
  }

  if (checking || (session && access === null)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink text-white">
        <Loader2 size={24} className="animate-spin text-accent" />
      </div>
    );
  }

  if (!session || !access?.allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink px-5 py-12 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121212] p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <img src="/logo-light.png" alt="Inforag Technology" className="h-9 w-auto object-contain" />
            <Link to="/" className="text-xs font-medium text-white/60 hover:text-accent">
              ← Live site
            </Link>
          </div>
          <h1 className="mt-7 text-2xl font-medium tracking-tight">Admin Console</h1>
          <p className="mt-1.5 text-sm text-white/60">
            Sign in with your Supabase administrator or editor account.
          </p>

          {session && !access?.allowed && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
              Your account ({session.user.email}) is not listed in <code>blog_admins</code> or <code>admin_profiles</code>.
              <button type="button" onClick={handleSignOut} className="ml-2 underline">Sign out</button>
            </div>
          )}

          {loginError && (
            <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
              {loginError}
            </p>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-white/75">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white/75">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-accent px-5 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white disabled:opacity-60"
            >
              {loginBusy ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={(t) => setActiveTab(t, t === "analytics" ? activeSub : "")}
      darkMode={darkMode}
      onToggleDark={toggleDark}
      onSync={() => loadAll(true)}
      syncing={syncing}
      onNewBlog={() => {
        setActiveTab("blogs");
        setOpenNewBlogSignal(true);
      }}
      userEmail={session.user.email}
      userRole={access.role}
      onSignOut={handleSignOut}
    >
      {schemaMissing && (
        <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-500">
          <strong className="block text-sm font-semibold">Action Required: Run Database Schema Migration</strong>
          Your Supabase project does not have the new tables yet (<code>admin_profiles</code>, <code>site_settings</code>, <code>site_pages</code>, <code>leads</code>, <code>analytics_events</code>, <code>crawler_hits</code>, <code>media_library</code>, <code>audit_logs</code>, and extended <code>blog_posts</code> columns). Open <strong>Supabase Dashboard → SQL Editor → New query</strong>, paste <code>supabase/admin-analytics-schema.sql</code>, and click <strong>Run</strong>, then click <strong>Sync</strong> above.
        </div>
      )}

      {activeTab === "dashboard" && (
        <DashboardOverview
          darkMode={darkMode}
          events={events}
          leads={leads}
          blogs={blogs}
          onNavigate={(t) => setActiveTab(t)}
          onNewBlog={() => {
            setActiveTab("blogs");
            setOpenNewBlogSignal(true);
          }}
        />
      )}

      {activeTab === "analytics" && (
        <AnalyticsModule
          darkMode={darkMode}
          subTab={activeSub}
          onSubTabChange={setSubTab}
          events={events}
        />
      )}

      {activeTab === "leads" && (
        <LeadsModule darkMode={darkMode} leads={leads} onRefresh={() => loadAll(true)} />
      )}

      {activeTab === "blogs" && (
        <BlogCmsModule
          darkMode={darkMode}
          blogs={blogs}
          events={events}
          onRefresh={() => loadAll(true)}
          openNewSignal={openNewBlogSignal}
          onClearNewSignal={() => setOpenNewBlogSignal(false)}
          editBlogId={editBlogId}
          onClearEditBlogId={() => setEditBlogId(null)}
        />
      )}

      {activeTab === "pages" && (
        <SitePagesModule
          darkMode={darkMode}
          pages={pages}
          settings={settings}
          events={events}
          onRefresh={() => loadAll(true)}
        />
      )}

      {activeTab === "seo" && (
        <SeoConsoleModule
          darkMode={darkMode}
          blogs={blogs}
          pages={pages}
          events={events}
          crawlers={crawlers}
          settings={settings}
          onRefresh={() => loadAll(true)}
          onEditBlog={(id) => {
            setEditBlogId(id);
            setActiveTab("blogs");
          }}
        />
      )}

      {(activeTab === "media" || activeTab === "settings") && (
        <EnterpriseModule
          darkMode={darkMode}
          section={activeTab}
          media={media}
          settings={settings}
          auditLogs={auditLogs}
          userRole={access.role}
          onRefresh={() => loadAll(true)}
        />
      )}
    </AdminLayout>
  );
}
