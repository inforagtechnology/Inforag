import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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

const PIE_COLORS = ["#DA7844", "#0EA5E9", "#10B981", "#8B5CF6", "#F59E0B"];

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
  const gridStroke = darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const tickColor = darkMode ? "#9CA3AF" : "#6B7280";
  const barCursor = { fill: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)" };
  const areaCursor = { stroke: darkMode ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)", strokeDasharray: "4 4" };
  const tooltipStyle = {
    backgroundColor: darkMode ? "#1A1A1A" : "#FFFFFF",
    border: darkMode ? "1px solid rgba(255,255,255,0.12)" : "1px solid #E5E7EB",
    borderRadius: "12px",
    fontSize: "12px",
    color: darkMode ? "#FFFFFF" : "#0A0A0A",
  };

  const stats = useMemo(() => {
    const now = Date.now();
    const fiveMinAgo = now - 5 * 60 * 1000;
    const cutoff = rangeDays > 0 ? now - rangeDays * 86400000 : 0;

    const valid = events.filter((e) => !e.is_bot);
    const activeVisitors = new Set(
      valid
        .filter((e) => new Date(e.created_at).getTime() >= fiveMinAgo)
        .map((e) => e.visitor_id || e.session_id)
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

    // Trend Area Chart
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
      .slice(-18)
      .map((b) => ({ label: b.label, views: b.views, unique: b.visitors.size }));

    // Device Donut Chart
    const devMap = new Map();
    pageviews.forEach((e) => {
      const dev = (e.device_type || "desktop").toLowerCase();
      devMap.set(dev, (devMap.get(dev) || 0) + 1);
    });
    const devices = [...devMap.entries()]
      .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
      .sort((a, b) => b.value - a.value);

    // Sources Breakdown
    const srcMap = new Map();
    pageviews.forEach((e) => {
      let src = "Direct";
      if (e.utm_source) src = e.utm_source;
      else if (e.referrer) {
        try {
          src = new URL(e.referrer).hostname.replace(/^www\./, "");
        } catch {
          src = e.referrer.slice(0, 24);
        }
      }
      srcMap.set(src, (srcMap.get(src) || 0) + 1);
    });
    const sources = [...srcMap.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Top Pages Bar Chart
    const pageMap = new Map();
    pageviews.forEach((e) => pageMap.set(e.path, (pageMap.get(e.path) || 0) + 1));
    const topPages = [...pageMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([path, views]) => ({ path: path.length > 26 ? `${path.slice(0, 26)}…` : path, fullPath: path, views }));

    // Top CTAs
    const ctaMap = new Map();
    inRange
      .filter((e) => e.last_clicked_cta)
      .forEach((e) => ctaMap.set(e.last_clicked_cta, (ctaMap.get(e.last_clicked_cta) || 0) + 1));
    const topCtas = [...ctaMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    const totalCtas = topCtas.reduce((s, [, c]) => s + c, 0) || 1;

    return {
      activeVisitors,
      pageViewsCount: pageviews.length,
      uniqueVisitors,
      newLeads,
      bounceRate,
      avgLoadMs,
      trend,
      devices,
      sources,
      topPages,
      topCtas,
      totalCtas,
    };
  }, [events, leads, rangeDays]);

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
    <div className="space-y-5">
      {/* Header + Range Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Overview</h2>
          <p className={`text-xs ${mutedCls}`}>
            Live visitors, leads, and website performance.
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
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className={`rounded-2xl border p-4 transition-all hover:border-accent/40 ${cardCls}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[11px] font-medium ${mutedCls}`}>{label}</span>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${softBg}`}>
                <Icon size={14} className={accent} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
          </div>
        ))}
      </div>

      {/* Gradient Area Chart + Quick Shortcuts */}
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
            <div className={`mt-6 flex h-60 items-center justify-center rounded-xl text-xs ${softBg} ${mutedCls}`}>
              No traffic recorded yet in this window. Visit your live site to start collecting real events.
            </div>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.trend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DA7844" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#DA7844" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradUnique" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="label" stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={areaCursor} />
                  <Area type="monotone" dataKey="views" name="Page Views" stroke="#DA7844" strokeWidth={2.5} fill="url(#gradViews)" />
                  <Area type="monotone" dataKey="unique" name="Unique Visitors" stroke="#0EA5E9" strokeWidth={2.5} fill="url(#gradUnique)" />
                </AreaChart>
              </ResponsiveContainer>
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
              { tab: "analytics", label: "World Map & Live Visitors", meta: `${stats.activeVisitors} online now`, icon: Activity },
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

      {/* Devices Donut + Sources Donut */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Device Breakdown</h3>
          {stats.devices.length === 0 ? (
            <p className={`mt-4 text-xs ${mutedCls}`}>No device data yet.</p>
          ) : (
            <div className="mt-3 grid items-center gap-4 sm:grid-cols-2">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.devices}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={3}
                    >
                      {stats.devices.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {stats.devices.map((d, idx) => (
                  <div key={d.name} className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${softBg}`}>
                    <span className="inline-flex items-center gap-2 font-medium">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                      {d.name}
                    </span>
                    <span className="font-bold">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Traffic Sources &amp; Referrers</h3>
          {stats.sources.length === 0 ? (
            <p className={`mt-4 text-xs ${mutedCls}`}>No referrer data yet.</p>
          ) : (
            <div className="mt-3 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.sources} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={100} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={barCursor} />
                  <Bar dataKey="value" name="Visits" radius={[0, 8, 8, 0]} maxBarSize={28} fill="#DA7844" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Top Pages Bar Chart & Top Clicked CTAs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Top Pages</h3>
          {stats.topPages.length === 0 ? (
            <p className={`mt-4 text-xs ${mutedCls}`}>No page views recorded yet.</p>
          ) : (
            <div className="mt-3 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.topPages} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="path" width={125} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={barCursor} />
                  <Bar dataKey="views" name="Views" radius={[0, 8, 8, 0]} maxBarSize={28} fill="#0EA5E9" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <MousePointerClick size={15} className="text-accent" />
            Top Clicked CTAs
          </h3>
          <div className="mt-4 space-y-3">
            {stats.topCtas.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No CTA clicks tracked yet.</p>
            ) : (
              stats.topCtas.map(([label, count]) => {
                const pct = Math.round((count / stats.totalCtas) * 100);
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-medium">{label}</span>
                      <span className="ml-3 shrink-0 font-bold text-accent">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className={`mt-1.5 h-2 overflow-hidden rounded-full ${softBg}`}>
                      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
