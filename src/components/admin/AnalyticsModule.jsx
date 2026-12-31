import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, ChevronDown, Clock, Download, Globe, MapPin, MousePointerClick, Search, TrendingUp, Users, X } from "lucide-react";
import { exportCsv } from "../../lib/adminApi.js";
import WorldVisitorMap from "./WorldVisitorMap.jsx";

const SUB_TABS = [
  { id: "live", label: "Live Visitors", icon: Activity },
  { id: "pages", label: "Traffic & Pages", icon: TrendingUp },
  { id: "funnel", label: "Funnel, Bounce & Peaks", icon: Users },
  { id: "map", label: "World Map & Cities", icon: Globe },
];

export default function AnalyticsModule({ darkMode, subTab, onSubTabChange, events = [] }) {
  const activeSub = SUB_TABS.some((t) => t.id === subTab) ? subTab : "live";
  const [filterMode, setFilterMode] = useState("all");
  const [search, setSearch] = useState("");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [selectedVisit, setSelectedVisit] = useState(null);

  const cardCls = darkMode
    ? "border-white/10 bg-[#141414] text-white"
    : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist";
  const inputCls = darkMode
    ? "border-white/15 bg-white/5 text-white placeholder-white/40 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";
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

  const humanEvents = useMemo(() => events.filter((e) => !e.is_bot), [events]);

  // 1) Live Visitors (last 30 mins) — aggregated by (session_id, path) with full telemetry
  const liveData = useMemo(() => {
    const now = Date.now();
    const fiveAgo = now - 5 * 60 * 1000;
    const thirtyAgo = now - 30 * 60 * 1000;
    const recent = humanEvents.filter((e) => new Date(e.created_at).getTime() >= thirtyAgo);

    // Group events by (session_id, path) so scroll/duration/clicks reflect the latest real ping
    const grouped = new Map();
    for (const e of recent) {
      const sid = e.session_id || e.visitor_id || e.id;
      const key = `${sid}::${e.path}`;
      const ts = new Date(e.created_at).getTime();
      let g = grouped.get(key);
      if (!g) {
        g = {
          ...e,
          _key: key,
          _ts: ts,
          _maxDur: Number(e.duration_ms || 0),
          _maxScroll: Number(e.scroll_depth_pct || 0),
          _maxClicks: Number(e.click_count || 0),
          _loadMs: Number(e.page_load_ms || 0),
          _lastCta: e.last_clicked_cta || "",
        };
        grouped.set(key, g);
      } else {
        if (ts > g._ts) {
          g._ts = ts;
          g.created_at = e.created_at;
        }
        g._maxDur = Math.max(g._maxDur, Number(e.duration_ms || 0));
        g._maxScroll = Math.max(g._maxScroll, Number(e.scroll_depth_pct || 0));
        g._maxClicks = Math.max(g._maxClicks, Number(e.click_count || 0));
        if (!g._loadMs && e.page_load_ms) g._loadMs = Number(e.page_load_ms);
        if (e.last_clicked_cta) g._lastCta = e.last_clicked_cta;
        if (!g.city && e.city) g.city = e.city;
        if (!g.country && e.country) g.country = e.country;
        if (!g.isp && e.isp) g.isp = e.isp;
      }
    }

    const allVisits = [...grouped.values()].sort((a, b) => b._ts - a._ts);
    const active5mVisitors = new Set(
      allVisits.filter((v) => v._ts >= fiveAgo).map((v) => v.visitor_id || v.session_id)
    ).size;
    const unique30m = new Set(allVisits.map((v) => v.visitor_id || v.session_id)).size;
    const returningCount = allVisits.filter((v) => v.is_returning).length;
    const durList = allVisits.filter((v) => v._maxDur > 0).map((v) => v._maxDur);
    const avgSec = durList.length ? Math.round(durList.reduce((a, b) => a + b, 0) / durList.length / 1000) : 0;

    const q = search.trim().toLowerCase();
    const rows = allVisits.filter((e) => {
      if (filterMode === "active_5m" && e._ts < fiveAgo) return false;
      if (filterMode === "exact_location" && !e.city) return false;
      if (filterMode === "returning" && !e.is_returning) return false;
      if (filterMode === "cta" && !e._lastCta && e._maxClicks === 0) return false;
      if (deviceFilter !== "all" && e.device_type !== deviceFilter) return false;
      if (q) {
        const hay = `${e.path} ${e.city} ${e.region} ${e.country} ${e.isp} ${e.browser} ${e.os} ${e.referrer} ${e.utm_source} ${e.utm_campaign} ${e._lastCta}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const browsers = new Map();
    const oses = new Map();
    humanEvents.forEach((e) => {
      if (e.browser) browsers.set(e.browser, (browsers.get(e.browser) || 0) + 1);
      if (e.os) oses.set(e.os, (oses.get(e.os) || 0) + 1);
    });
    return {
      rows,
      fiveAgo,
      active5mVisitors,
      unique30m,
      returningPct: allVisits.length ? Math.round((returningCount / allVisits.length) * 100) : 0,
      avgSec,
      topBrowsers: [...browsers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
      topOs: [...oses.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
    };
  }, [humanEvents, filterMode, deviceFilter, search]);

  // Session journey for the selected visitor row
  const selectedJourney = useMemo(() => {
    if (!selectedVisit) return [];
    const sid = selectedVisit.session_id || selectedVisit.visitor_id;
    return humanEvents
      .filter((e) => (e.session_id || e.visitor_id) === sid && e.event_type === "pageview")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [selectedVisit, humanEvents]);

  // 2) Traffic & Pages aggregation (combines pageview + ping max scroll/duration per session & path)
  const pageRows = useMemo(() => {
    // First compute best engagement metrics per (session_id, path) across pageview + ping rows
    const sessionPathStats = new Map();
    humanEvents.forEach((e) => {
      if (e.event_type !== "pageview" && e.event_type !== "ping") return;
      const key = `${e.session_id || e.visitor_id}::${e.path}`;
      if (!sessionPathStats.has(key)) {
        sessionPathStats.set(key, { maxDur: 0, maxScroll: 0, maxClicks: 0 });
      }
      const st = sessionPathStats.get(key);
      st.maxDur = Math.max(st.maxDur, Number(e.duration_ms || 0));
      st.maxScroll = Math.max(st.maxScroll, Number(e.scroll_depth_pct || 0));
      st.maxClicks = Math.max(st.maxClicks, Number(e.click_count || 0));
    });

    const map = new Map();
    humanEvents
      .filter((e) => e.event_type === "pageview")
      .forEach((e) => {
        if (!map.has(e.path)) {
          map.set(e.path, { path: e.path, views: 0, visitors: new Set(), totalDur: 0, totalScroll: 0, bounces: 0 });
        }
        const row = map.get(e.path);
        const st = sessionPathStats.get(`${e.session_id || e.visitor_id}::${e.path}`) || {
          maxDur: 0,
          maxScroll: 0,
          maxClicks: 0,
        };
        row.views += 1;
        row.visitors.add(e.visitor_id || e.session_id);
        row.totalDur += st.maxDur;
        row.totalScroll += st.maxScroll;
        if (st.maxDur < 10000 && st.maxClicks === 0 && st.maxScroll < 25) row.bounces += 1;
      });
    return [...map.values()]
      .map((r) => ({
        path: r.path,
        shortPath: r.path.length > 22 ? `${r.path.slice(0, 22)}…` : r.path,
        views: r.views,
        unique: r.visitors.size,
        avgTimeSec: r.views ? Math.round(r.totalDur / r.views / 1000) : 0,
        avgScroll: r.views ? Math.round(r.totalScroll / r.views) : 0,
        bounceRate: r.views ? Math.round((r.bounces / r.views) * 100) : 0,
      }))
      .sort((a, b) => b.views - a.views);
  }, [humanEvents]);

  // 3) Funnel & Peaks
  const funnelData = useMemo(() => {
    const sessions = new Map();
    humanEvents.forEach((e) => {
      const k = e.session_id || e.visitor_id;
      if (!sessions.has(k)) sessions.set(k, []);
      sessions.get(k).push(e);
    });
    const total = sessions.size;
    let engaged = 0;
    let visitedServicesOrBlog = 0;
    let visitedContact = 0;
    let clickedCta = 0;
    sessions.forEach((list) => {
      if (list.some((x) => Number(x.scroll_depth_pct || 0) >= 40 || Number(x.duration_ms || 0) >= 15000)) engaged++;
      if (list.some((x) => x.path.startsWith("/services") || x.path.startsWith("/blog") || x.path.startsWith("/works")))
        visitedServicesOrBlog++;
      if (list.some((x) => x.path.startsWith("/contact"))) visitedContact++;
      if (list.some((x) => x.event_type === "cta" || Boolean(x.last_clicked_cta))) clickedCta++;
    });

    const hours = Array(24).fill(0);
    const days = Array(7).fill(0);
    humanEvents
      .filter((e) => e.event_type === "pageview")
      .forEach((e) => {
        const d = new Date(e.created_at);
        hours[d.getHours()] += 1;
        days[d.getDay()] += 1;
      });

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return {
      steps: [
        { label: "Total Sessions", count: total },
        { label: "Engaged (40% / 15s+)", count: engaged },
        { label: "Services / Blog / Works", count: visitedServicesOrBlog },
        { label: "Reached Contact", count: visitedContact },
        { label: "Clicked CTA", count: clickedCta },
      ],
      hourChart: hours.map((views, h) => ({ label: `${h}:00`, views })),
      dayChart: days.map((views, d) => ({ label: dayNames[d], views })),
    };
  }, [humanEvents]);

  // 4) Geo / Cities / ISPs + Real Map Pin Clusters
  const geoData = useMemo(() => {
    const cityMap = new Map();
    const countryCounts = {};
    const pinMap = new Map();

    humanEvents.forEach((e) => {
      const country = e.country || "Unknown";
      const city = e.city || "Unknown";
      const key = `${city}, ${country}`;
      if (country && country !== "Unknown") {
        countryCounts[country.toLowerCase()] = (countryCounts[country.toLowerCase()] || 0) + 1;
      }
      if (!cityMap.has(key)) {
        cityMap.set(key, { city, country, isp: e.isp || "—", count: 0 });
      }
      cityMap.get(key).count += 1;

      if (typeof e.lat === "number" && typeof e.lng === "number") {
        const pk = `${e.lat.toFixed(1)},${e.lng.toFixed(1)}`;
        if (!pinMap.has(pk)) {
          pinMap.set(pk, { lat: e.lat, lng: e.lng, label: key, isp: e.isp || "—", count: 0 });
        }
        pinMap.get(pk).count += 1;
      }
    });

    return {
      cities: [...cityMap.values()].sort((a, b) => b.count - a.count).slice(0, 25),
      pins: [...pinMap.values()].sort((a, b) => b.count - a.count).slice(0, 120),
      countryCounts,
    };
  }, [humanEvents]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Analytics</h2>
          <p className={`text-xs ${mutedCls}`}>
            Visitors, top pages, peaks, and live geography.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            exportCsv(
              `inforag-analytics-${activeSub}.csv`,
              activeSub === "pages"
                ? pageRows
                : liveData.rows.map((r) => ({
                    time: r.created_at,
                    visitor_type: r.is_returning ? "Returning" : "New",
                    path: r.path,
                    city: r.city,
                    country: r.country,
                    isp: r.isp || "",
                    device: r.device_type,
                    browser: r.browser,
                    os: r.os,
                    screen: r.screen_resolution || "",
                    timezone: r.timezone || "",
                    time_sec: Math.round((r._maxDur || 0) / 1000),
                    scroll_pct: r._maxScroll || 0,
                    clicks: r._maxClicks || 0,
                    last_cta: r._lastCta || "",
                    load_ms: r._loadMs || 0,
                    referrer: r.referrer,
                    utm_source: r.utm_source,
                    utm_campaign: r.utm_campaign || "",
                    gclid: r.gclid || "",
                    fbclid: r.fbclid || "",
                  }))
            )
          }
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/15 px-3.5 text-xs font-bold text-accent transition-colors hover:bg-accent hover:text-ink"
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className={`flex flex-wrap gap-1.5 rounded-2xl border p-1.5 ${cardCls}`}>
        {SUB_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSubTabChange(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${activeSub === id
              ? "bg-accent text-ink"
              : darkMode
                ? "text-white/65 hover:bg-white/5 hover:text-white"
                : "text-neutral-600 hover:bg-mist hover:text-ink"
              }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* 1) LIVE VISITORS */}
      {activeSub === "live" && (
        <div className="space-y-4">
          {/* Live Summary Mini-KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className={`rounded-2xl border p-4 ${cardCls}`}>
              <p className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Active Now (5m)
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-emerald-500">{liveData.active5mVisitors}</p>
            </div>
            <div className={`rounded-2xl border p-4 ${cardCls}`}>
              <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Visitors (30m)</p>
              <p className="mt-1.5 text-2xl font-semibold">{liveData.unique30m}</p>
            </div>
            <div className={`rounded-2xl border p-4 ${cardCls}`}>
              <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Returning</p>
              <p className="mt-1.5 text-2xl font-semibold text-accent">{liveData.returningPct}%</p>
            </div>
            <div className={`rounded-2xl border p-4 ${cardCls}`}>
              <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Avg Time on Page</p>
              <p className="mt-1.5 text-2xl font-semibold">{liveData.avgSec}s</p>
            </div>
          </div>

          {(liveData.topBrowsers.length > 0 || liveData.topOs.length > 0) && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className={`rounded-2xl border p-4 ${cardCls}`}>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Top Browsers</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {liveData.topBrowsers.map(([b, c]) => (
                    <span key={b} className={`rounded-full px-3 py-1 text-xs font-semibold ${softBg}`}>
                      {b} <span className="ml-1 text-accent">{c}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className={`rounded-2xl border p-4 ${cardCls}`}>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Top Operating Systems</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {liveData.topOs.map(([o, c]) => (
                    <span key={o} className={`rounded-full px-3 py-1 text-xs font-semibold ${softBg}`}>
                      {o} <span className="ml-1 text-accent">{c}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  ["all", "All (30m)"],
                  ["active_5m", "Active 5m"],
                  ["returning", "Returning"],
                  ["cta", "Clicked / Engaged"],
                  ["exact_location", "Exact Location"],
                ].map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFilterMode(id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${filterMode === id ? "bg-accent text-ink" : `${softBg} ${mutedCls}`
                      }`}
                  >
                    {lbl}
                  </button>
                ))}
                <select
                  value={deviceFilter}
                  onChange={(e) => setDeviceFilter(e.target.value)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold focus:outline-none ${inputCls}`}
                >
                  <option value="all">All devices</option>
                  <option value="desktop">Desktop</option>
                  <option value="mobile">Mobile</option>
                  <option value="tablet">Tablet</option>
                </select>
              </div>

              <div className="relative w-full md:w-64">
                <Search size={14} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedCls}`} />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search path, city, ISP, CTA..."
                  className={`w-full rounded-full border py-1.5 pl-9 pr-3 text-xs focus:outline-none ${inputCls}`}
                />
              </div>
            </div>

            {liveData.rows.length === 0 ? (
              <p className={`rounded-xl p-8 text-center text-xs ${softBg} ${mutedCls}`}>
                No visitor activity in the last 30 minutes matching your filters.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-xs">
                  <thead className={`border-b border-inherit text-[10px] uppercase tracking-wider ${mutedCls}`}>
                    <tr>
                      <th className="py-2.5 pr-3">Time</th>
                      <th className="py-2.5 pr-3">Visitor</th>
                      <th className="py-2.5 pr-3">Page &amp; CTA</th>
                      <th className="py-2.5 pr-3">Location / ISP</th>
                      <th className="py-2.5 pr-3">Device / OS</th>
                      <th className="py-2.5 pr-3">Engagement</th>
                      <th className="py-2.5">Source / UTM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {liveData.rows.slice(0, 60).map((r) => {
                      const isActiveNow = r._ts >= liveData.fiveAgo;
                      const isSelected = selectedVisit?._key === r._key;
                      return (
                        <tr
                          key={r._key}
                          onClick={() => setSelectedVisit(isSelected ? null : r)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? darkMode
                                ? "bg-accent/10"
                                : "bg-accent/10"
                              : darkMode
                                ? "hover:bg-white/[0.03]"
                                : "hover:bg-mist/60"
                          }`}
                          title="Click to inspect full visitor details & session journey"
                        >
                          <td className={`py-2.5 pr-3 whitespace-nowrap ${mutedCls}`}>
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isActiveNow ? "animate-pulse bg-emerald-500" : "bg-neutral-500/40"
                                }`}
                              />
                              {new Date(r.created_at).toLocaleTimeString()}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                r.is_returning
                                  ? "bg-accent/15 text-accent"
                                  : darkMode
                                    ? "bg-white/10 text-white/75"
                                    : "bg-neutral-200 text-ink/75"
                              }`}
                            >
                              {r.is_returning ? "Returning" : "New"}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3">
                            <p className="font-semibold">{r.path}</p>
                            {r._lastCta && (
                              <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-accent">
                                <MousePointerClick size={10} /> {r._lastCta}
                              </p>
                            )}
                          </td>
                          <td className="py-2.5 pr-3">
                            <p>{[r.city, r.country].filter(Boolean).join(", ") || "—"}</p>
                            {r.isp && <p className={`text-[10px] ${mutedCls}`}>{r.isp}</p>}
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <p>{r.device_type} · {r.browser}</p>
                            <p className={`text-[10px] ${mutedCls}`}>{r.os}{r.screen_resolution ? ` · ${r.screen_resolution}` : ""}</p>
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                              <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 ${softBg}`}>
                                <Clock size={10} /> {Math.round((r._maxDur || 0) / 1000)}s
                              </span>
                              <span className={`rounded px-1.5 py-0.5 ${softBg}`}>{r._maxScroll || 0}%</span>
                              <span className={`rounded px-1.5 py-0.5 ${softBg}`}>{r._maxClicks || 0} clicks</span>
                            </div>
                          </td>
                          <td className={`py-2.5 ${mutedCls}`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate max-w-[140px]">
                                {r.utm_source || r.referrer || "Direct"}
                                {r.utm_campaign ? ` · ${r.utm_campaign}` : ""}
                              </span>
                              <ChevronDown
                                size={13}
                                className={`shrink-0 transition-transform ${isSelected ? "rotate-180 text-accent" : ""}`}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className={`mt-3 text-[11px] ${mutedCls}`}>
                  Tip: Click any visitor row to inspect technical details (load speed, viewport, timezone, language, UTM/gclid/fbclid) and full session journey.
                </p>
              </div>
            )}

            {/* Selected Visitor Detail Drawer */}
            {selectedVisit && (
              <div className={`mt-4 rounded-2xl border border-accent/35 p-5 ${softBg}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-accent">
                      Visitor &amp; Session Inspector
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {selectedVisit.path} · {[selectedVisit.city, selectedVisit.region, selectedVisit.country].filter(Boolean).join(", ") || "Unknown location"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedVisit(null)}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-inherit hover:border-accent"
                    aria-label="Close inspector"
                  >
                    <X size={13} />
                  </button>
                </div>

                <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>Load Speed</p>
                    <p className="font-semibold">{selectedVisit._loadMs ? `${selectedVisit._loadMs} ms` : "—"}</p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>Screen / Viewport</p>
                    <p className="font-semibold">{selectedVisit.screen_resolution || "—"} / {selectedVisit.viewport || "—"}</p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>Timezone / Language</p>
                    <p className="font-semibold">{selectedVisit.timezone || "—"} · {selectedVisit.language || "—"}</p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>ISP / Theme</p>
                    <p className="font-semibold">{selectedVisit.isp || "—"} · {selectedVisit.theme || "—"}</p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>Referrer</p>
                    <p className="truncate font-semibold">{selectedVisit.referrer || "Direct"}</p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>UTM Source / Medium</p>
                    <p className="font-semibold">{[selectedVisit.utm_source, selectedVisit.utm_medium].filter(Boolean).join(" / ") || "—"}</p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>Campaign / Click IDs</p>
                    <p className="truncate font-semibold">
                      {selectedVisit.utm_campaign || "—"}
                      {selectedVisit.gclid ? " · gclid" : ""}
                      {selectedVisit.fbclid ? " · fbclid" : ""}
                    </p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase ${mutedCls}`}>Last CTA Clicked</p>
                    <p className="font-semibold text-accent">{selectedVisit._lastCta || "None"}</p>
                  </div>
                </div>

                {selectedJourney.length > 0 && (
                  <div className="mt-4 border-t border-inherit pt-3">
                    <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
                      Session Page Journey ({selectedJourney.length} pages)
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                      {selectedJourney.map((step, i) => (
                        <span key={step.id || i} className="inline-flex items-center gap-1.5">
                          <span className={`rounded-lg border border-inherit px-2.5 py-1 font-medium ${darkMode ? "bg-[#141414]" : "bg-white"}`}>
                            {step.path}
                          </span>
                          {i < selectedJourney.length - 1 && <span className="text-accent">→</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2) TRAFFIC & PAGES */}
      {activeSub === "pages" && (
        <div className="space-y-6">
          {pageRows.length > 0 && (
            <div className={`rounded-2xl border p-5 ${cardCls}`}>
              <h3 className="text-sm font-semibold">Views &amp; Avg Scroll Depth by Page</h3>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pageRows.slice(0, 10)} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="shortPath" stroke={tickColor} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={barCursor} />
                    <Bar dataKey="views" name="Views" fill="#DA7844" maxBarSize={42} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="avgScroll" name="Avg Scroll %" fill="#0EA5E9" maxBarSize={42} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className={`rounded-2xl border p-5 ${cardCls}`}>
            {pageRows.length === 0 ? (
              <p className={`rounded-xl p-8 text-center text-xs ${softBg} ${mutedCls}`}>No page data yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className={`border-b border-inherit text-[10px] uppercase tracking-wider ${mutedCls}`}>
                    <tr>
                      <th className="py-2.5 pr-3">Page Path</th>
                      <th className="py-2.5 pr-3">Views</th>
                      <th className="py-2.5 pr-3">Unique</th>
                      <th className="py-2.5 pr-3">Avg Time</th>
                      <th className="py-2.5 pr-3">Avg Scroll</th>
                      <th className="py-2.5">Bounce Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {pageRows.map((p) => (
                      <tr key={p.path}>
                        <td className="py-2.5 pr-3 font-medium">{p.path}</td>
                        <td className="py-2.5 pr-3 font-semibold text-accent">{p.views}</td>
                        <td className="py-2.5 pr-3">{p.unique}</td>
                        <td className="py-2.5 pr-3">{p.avgTimeSec}s</td>
                        <td className="py-2.5 pr-3">{p.avgScroll}%</td>
                        <td className="py-2.5">{p.bounceRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3) FUNNEL, BOUNCE & PEAKS */}
      {activeSub === "funnel" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className={`rounded-2xl border p-5 ${cardCls}`}>
              <h3 className="text-sm font-semibold">Conversion Funnel</h3>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData.steps} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                    <XAxis type="number" allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="label" width={145} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={barCursor} />
                    <Bar dataKey="count" name="Sessions" fill="#DA7844" maxBarSize={28} radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`rounded-2xl border p-5 ${cardCls}`}>
              <h3 className="text-sm font-semibold">Daily Activity Peak</h3>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData.dayChart} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="label" stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={barCursor} />
                    <Bar dataKey="views" name="Page Views" fill="#10B981" maxBarSize={38} radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 ${cardCls}`}>
            <h3 className="text-sm font-semibold">24-Hour Activity Curve</h3>
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={funnelData.hourChart} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradHour" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="label" stroke={tickColor} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={areaCursor} />
                  <Area type="monotone" dataKey="views" name="Views" stroke="#0EA5E9" strokeWidth={2.5} fill="url(#gradHour)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 4) REAL WORLD MAP & CITIES */}
      {activeSub === "map" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className={`rounded-2xl border p-5 lg:col-span-8 ${cardCls}`}>
            <h3 className="text-sm font-semibold">Interactive World Visitor Map</h3>
            <p className={`mb-4 text-xs ${mutedCls}`}>
              Real Natural Earth projection with zoom/pan, country highlights, and proportional glowing pins.
            </p>
            <WorldVisitorMap darkMode={darkMode} pins={geoData.pins} countryCounts={geoData.countryCounts} />
          </div>

          <div className={`rounded-2xl border p-5 lg:col-span-4 ${cardCls}`}>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <MapPin size={15} className="text-accent" /> Top Cities &amp; ISPs
            </h3>
            <div className="mt-4 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
              {geoData.cities.length === 0 ? (
                <p className={`text-xs ${mutedCls}`}>
                  No geolocated visits yet (live deployment resolves city/country/ISP via `/api/track`).
                </p>
              ) : (
                geoData.cities.map((c) => (
                  <div key={`${c.city}-${c.country}`} className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs ${softBg}`}>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {c.city}, {c.country}
                      </p>
                      <p className={`truncate text-[10px] ${mutedCls}`}>{c.isp}</p>
                    </div>
                    <span className="ml-3 font-bold text-accent">{c.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
