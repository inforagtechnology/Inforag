import { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Clock,
  Eye,
  FileText,
  Gauge,
  Inbox,
  MousePointerClick,
  Plus,
  SearchCheck,
  Users,
} from "lucide-react";

const RANGES = [
  { id: 1, label: "24h" },
  { id: 7, label: "7d" },
  { id: 30, label: "30d" },
  { id: 90, label: "90d" },
  { id: 0, label: "All" },
];

export default function DashboardOverview({
  darkMode,
  events = [],
  leads = [],
  blogs = [],
  onNavigate,
  onNewBlog,
}) {
  const [rangeDays, setRangeDays] = useState(30);

  const cardCls = darkMode
    ? "border-white/10 bg-[#141414] text-white"
    : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist";

  const stats = useMemo(() => {
    const now = Date.now();
    const fiveMinAgo = now - 5 * 60 * 1000;
    const cutoff = rangeDays > 0 ? now - rangeDays * 86400000 : 0;

    const valid = events.filter((e) => !e.is_bot);
    const activeVisitors = new Set(
      valid.filter((e) => new Date(e.created_at).getTime() >= fiveMinAgo).map((e) => e.visitor_id || e.session_id)
    ).size;

    const inRange = cutoff ? valid.filter((e) => new Date(e.created_at).getTime() >= cutoff) : valid;
    const pageviews = inRange.filter((e) => e.event_type === "pageview");
    const uniqueVisitors = new Set(pageviews.map((e) => e.visitor_id || e.session_id)).size;

    const bySession = new Map();
    pageviews.forEach((e) => {
      const k = e.session_id || e.visitor_id;
      if (!bySession.has(k)) bySession.set(k, []);
      bySession.get(k).push(e);
    });
    const sessionCount = bySession.size;
    const bounces = [...bySession.values()].filter(
      (arr) => arr.length === 1 && Math.max(...arr.map((x) => Number(x.duration_ms || 0))) < 10000
    ).length;
    const bounceRate = sessionCount ? Math.round((bounces / sessionCount) * 100) : 0;

    const loads = pageviews.map((e) => Number(e.page_load_ms || 0)).filter((v) => v > 0 && v < 60000);
    const avgLoadMs = loads.length ? Math.round(loads.reduce((a, b) => a + b, 0) / loads.length) : 0;

    const newLeads = leads.filter((l) => l.status === "new").length;

    // Trend buckets
    const buckets = new Map();
    pageviews.forEach((e) => {
      const d = new Date(e.created_at);
      const key =
        rangeDays === 1
          ? `${String(d.getHours()).padStart(2, "0")}:00`
          : d.toISOString().split("T")[0].slice(5);
      if (!buckets.has(key)) buckets.set(key, { label: key, views: 0, visitors: new Set() });
      const b = buckets.get(key);
      b.views += 1;
      b.visitors.add(e.visitor_id || e.session_id);
    });
    const trend = [...buckets.values()]
      .sort((a, b) => a.label.localeCompare(b.label))
      .slice(-14)
      .map((b) => ({ label: b.label, views: b.views, unique: b.visitors.size }));

    // Top pages
    const pageMap = new Map();
    pageviews.forEach((e) => {
      pageMap.set(e.path, (pageMap.get(e.path) || 0) + 1);
    });
    const topPages = [...pageMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

    // Top CTAs / Chatbot FAQs
    const ctaMap = new Map();
    inRange
      .filter((e) => e.last_clicked_cta)
      .forEach((e) => {
        ctaMap.set(e.last_clicked_cta, (ctaMap.get(e.last_clicked_cta) || 0) + 1);
      });
    const topCtas = [...ctaMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

    return {
      activeVisitors,
      pageViewsCount: pageviews.length,
      uniqueVisitors,
      newLeads,
      bounceRate,
      avgLoadMs,
      trend,
      topPages,
      topCtas,
    };
  }, [events, leads, rangeDays]);

  const maxTrend = Math.max(1, ...stats.trend.map((t) => Math.max(t.views, t.unique)));

  const kpis = [
    { label: "Active Visitors (5m)", value: stats.activeVisitors, icon: Activity, accent: "text-emerald-500" },
    { label: "Page Views", value: stats.pageViewsCount, icon: Eye, accent: "text-accent" },
    { label: "Unique Visitors", value: stats.uniqueVisitors, icon: Users, accent: "text-sky-500" },
    { label: "New Form Leads", value: stats.newLeads, icon: Inbox, accent: "text-amber-500" },
    { label: "Bounce Rate", value: `${stats.bounceRate}%`, icon: Clock, accent: "text-rose-500" },
    {
      label: "Avg Load Speed",
      value: stats.avgLoadMs ? `${(stats.avgLoadMs / 1000).toFixed(2)}s` : "—",
      icon: Gauge,
      accent: "text-violet-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Range Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Real-Time Overview</h2>
          <p className={`text-xs sm:text-sm ${mutedCls}`}>
            Live telemetry, leads, and content health from your Supabase database (zero dummy data).
          </p>
        </div>

        <div className={`inline-flex w-fit items-center gap-1 rounded-xl border p-1 ${cardCls}`}>
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRangeDays(r.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                rangeDays === r.id
                  ? "bg-accent text-ink"
                  : darkMode
                    ? "text-white/60 hover:text-white"
                    : "text-neutral-600 hover:text-ink"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className={`rounded-2xl border p-4 transition-colors ${cardCls}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[11px] font-semibold ${mutedCls}`}>{label}</span>
              <Icon size={15} className={accent} />
            </div>
            <p className="mt-2.5 text-2xl font-semibold tracking-tight">{value}</p>
          </div>
        ))}
      </div>

      {/* Traffic Trend Chart + Quick Shortcuts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className={`rounded-2xl border p-5 lg:col-span-8 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">Traffic Trend</h3>
              <p className={`text-xs ${mutedCls}`}>Page views vs unique visitors</p>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" /> Views
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Unique
              </span>
            </div>
          </div>

          {stats.trend.length === 0 ? (
            <div className={`mt-6 flex h-52 items-center justify-center rounded-xl text-xs ${softBg} ${mutedCls}`}>
              No traffic recorded yet in this window. Visit your live site to start collecting real events.
            </div>
          ) : (
            <div className="mt-5 flex h-56 items-end gap-2 overflow-x-auto pb-2">
              {stats.trend.map((pt) => {
                const vPct = Math.max(4, Math.round((pt.views / maxTrend) * 100));
                const uPct = Math.max(4, Math.round((pt.unique / maxTrend) * 100));
                return (
                  <div key={pt.label} className="flex min-w-[36px] flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-44 w-full items-end justify-center gap-1">
                      <div
                        title={`${pt.label}: ${pt.views} views`}
                        className="w-3 rounded-t-md bg-accent transition-all"
                        style={{ height: `${vPct}%` }}
                      />
                      <div
                        title={`${pt.label}: ${pt.unique} unique`}
                        className="w-3 rounded-t-md bg-sky-500 transition-all"
                        style={{ height: `${uPct}%` }}
                      />
                    </div>
                    <span className={`text-[10px] ${mutedCls}`}>{pt.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`rounded-2xl border p-5 lg:col-span-4 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Quick Shortcuts</h3>
          <p className={`text-xs ${mutedCls}`}>Jump straight into your workflow</p>
          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={onNewBlog}
              className="flex w-full items-center justify-between rounded-xl bg-accent px-4 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-accentDark hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <Plus size={14} strokeWidth={2.5} /> Write New Article
              </span>
              <ArrowUpRight size={14} />
            </button>
            {[
              { tab: "analytics", label: "Live Visitors & Map", meta: `${stats.activeVisitors} online now`, icon: Activity },
              { tab: "leads", label: "Leads Inbox", meta: `${leads.length} total leads`, icon: Inbox },
              { tab: "blogs", label: "Blog Manager", meta: `${blogs.length} articles`, icon: FileText },
              { tab: "seo", label: "Run SEO Audit", meta: "Pages & blogs", icon: SearchCheck },
            ].map(({ tab, label, meta, icon: Icon }) => (
              <button
                key={tab}
                type="button"
                onClick={() => onNavigate(tab)}
                className={`flex w-full items-center justify-between rounded-xl border border-inherit px-4 py-2.5 text-left transition-colors ${
                  darkMode ? "hover:bg-white/5" : "hover:bg-mist"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={15} className="text-accent" />
                  <span>
                    <span className="block text-xs font-semibold">{label}</span>
                    <span className={`block text-[11px] ${mutedCls}`}>{meta}</span>
                  </span>
                </span>
                <ArrowUpRight size={14} className={mutedCls} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top Pages & Top Clicked CTAs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Top Pages</h3>
          <div className="mt-4 space-y-2.5">
            {stats.topPages.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No page views recorded yet.</p>
            ) : (
              stats.topPages.map(([path, count]) => (
                <div key={path} className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${softBg}`}>
                  <span className="truncate font-medium">{path}</span>
                  <span className="ml-3 shrink-0 font-bold text-accent">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <MousePointerClick size={15} className="text-accent" />
            Top Clicked CTAs &amp; Chatbot Questions
          </h3>
          <div className="mt-4 space-y-2.5">
            {stats.topCtas.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No CTA or chatbot clicks tracked yet.</p>
            ) : (
              stats.topCtas.map(([label, count]) => (
                <div key={label} className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${softBg}`}>
                  <span className="truncate font-medium">{label}</span>
                  <span className="ml-3 shrink-0 font-bold text-accent">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
