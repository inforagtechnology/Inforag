import { Fragment, useMemo, useState } from "react";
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
import { Activity, ChevronDown, Download, Globe, MapPin, Search, TrendingUp, Users } from "lucide-react";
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
  const [windowRange, setWindowRange] = useState("30m"); // '30m' | '24h' | '7d'
  const [search, setSearch] = useState("");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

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

  // 1) Live Visitors (grouped by session+path with max engagement across pageview + ping)
  const liveData = useMemo(() => {
    const windowMs =
      windowRange === "7d"
        ? 7 * 24 * 60 * 60 * 1000
        : windowRange === "24h"
          ? 24 * 60 * 60 * 1000
          : 30 * 60 * 1000;
    const cutoff = Date.now() - windowMs;
    const fiveMinAgo = Date.now() - 5 * 60 * 1000;
    const recent = humanEvents.filter((e) => new Date(e.created_at).getTime() >= cutoff);

    // Aggregate per (session_id, path) so each visit shows real max scroll, duration, clicks, CTA
    const grouped = new Map();
    recent.forEach((e) => {
      const key = `${e.session_id || e.visitor_id || e.id}::${e.path}`;
      const existing = grouped.get(key);
      const ts = new Date(e.created_at).getTime();
      if (!existing) {
        grouped.set(key, {
          ...e,
          _key: key,
          _ts: ts,
          _active: ts >= fiveMinAgo,
          _maxScroll: Number(e.scroll_depth_pct || 0),
          _maxDur: Number(e.duration_ms || 0),
          _maxClicks: Number(e.click_count || 0),
          _lastCta: e.last_clicked_cta || "",
          _eventsCount: 1,
        });
      } else {
        if (ts > existing._ts) {
          existing._ts = ts;
          existing.created_at = e.created_at;
          if (ts >= fiveMinAgo) existing._active = true;
        }
        existing._maxScroll = Math.max(existing._maxScroll, Number(e.scroll_depth_pct || 0));
        existing._maxDur = Math.max(existing._maxDur, Number(e.duration_ms || 0));
        existing._maxClicks = Math.max(existing._maxClicks, Number(e.click_count || 0));
        if (e.last_clicked_cta) existing._lastCta = e.last_clicked_cta;
        if (!existing.city && e.city) existing.city = e.city;
        if (!existing.country && e.country) existing.country = e.country;
        if (!existing.isp && e.isp) existing.isp = e.isp;
        if (!existing.page_load_ms && e.page_load_ms) existing.page_load_ms = e.page_load_ms;
        existing._eventsCount += 1;
      }
    });

    const q = search.trim().toLowerCase();
    const rows = [...grouped.values()]
      .sort((a, b) => b._ts - a._ts)
      .filter((e) => {
        if (filterMode === "exact_location" && !e.city) return false;
        if (filterMode === "returning" && !e.is_returning) return false;
        if (filterMode === "cta" && !e._lastCta) return false;
        if (deviceFilter !== "all" && e.device_type !== deviceFilter) return false;
        if (q) {
          const hay = `${e.path} ${e.page_title} ${e.city} ${e.country} ${e.isp} ${e.browser} ${e.os} ${e.referrer} ${e.utm_source} ${e._lastCta}`.toLowerCase();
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
      activeCount: rows.filter((r) => r._active).length,
      topBrowsers: [...browsers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
      topOs: [...oses.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
    };
  }, [humanEvents, windowRange, filterMode, deviceFilter, search]);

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
                    path: r.path,
                    city: r.city,
                    country: r.country,
                    device: r.device_type,
                    browser: r.browser,
                    os: r.os,
                    duration_ms: r.duration_ms,
                    scroll_pct: r.scroll_depth_pct,
                    referrer: r.referrer,
                    utm_source: r.utm_source,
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
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeSub === id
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
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${liveData.activeCount > 0 ? "bg-emerald-500/15 text-emerald-500" : `${softBg} ${mutedCls}`}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${liveData.activeCount > 0 ? "animate-pulse bg-emerald-500" : "bg-neutral-400"}`} />
                  {liveData.activeCount} active now
                </span>
                <select
                  value={windowRange}
                  onChange={(e) => setWindowRange(e.target.value)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold focus:outline-none ${inputCls}`}
                >
                  <option value="30m">Last 30 mins</option>
                  <option value="24h">Last 24 hours</option>
                  <option value="7d">Last 7 days</option>
                </select>
                {[
                  ["all", "All"],
                  ["exact_location", "Exact Location"],
                  ["returning", "Returning"],
                  ["cta", "Clicked CTA"],
                ].map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFilterMode(id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      filterMode === id ? "bg-accent text-ink" : `${softBg} ${mutedCls}`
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
                  placeholder="Search path, city, CTA, ISP..."
                  className={`w-full rounded-full border py-1.5 pl-9 pr-3 text-xs focus:outline-none ${inputCls}`}
                />
              </div>
            </div>

            {liveData.rows.length === 0 ? (
              <p className={`rounded-xl p-8 text-center text-xs ${softBg} ${mutedCls}`}>
                No visitor activity in this window matching your filters. Try switching to <strong>Last 24 hours</strong> or <strong>Last 7 days</strong>.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <p className={`mb-2 text-[11px] ${mutedCls}`}>
                  Showing {liveData.rows.length} grouped visit(s) — click any row to inspect full visitor telemetry.
                </p>
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead className={`border-b border-inherit text-[10px] uppercase tracking-wider ${mutedCls}`}>
                    <tr>
                      <th className="py-2.5 pr-3">Last Active</th>
                      <th className="py-2.5 pr-3">Page</th>
                      <th className="py-2.5 pr-3">Visitor / Location</th>
                      <th className="py-2.5 pr-3">Device / Browser</th>
                      <th className="py-2.5 pr-3">Engagement</th>
                      <th className="py-2.5 pr-3">Source / CTA</th>
                      <th className="py-2.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {liveData.rows.slice(0, 60).map((r) => {
                      const isOpen = expandedId === r._key;
                      const durSec = Math.round(r._maxDur / 1000);
                      return (
                        <Fragment key={r._key}>
                          <tr
                            onClick={() => setExpandedId(isOpen ? null : r._key)}
                            className={`cursor-pointer transition-colors ${darkMode ? "hover:bg-white/[0.03]" : "hover:bg-mist/60"}`}
                          >
                            <td className={`py-2.5 pr-3 whitespace-nowrap ${mutedCls}`}>
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className={`h-2 w-2 rounded-full ${r._active ? "bg-emerald-500" : "bg-neutral-500/40"}`}
                                  title={r._active ? "Active in last 5 mins" : "Earlier visit"}
                                />
                                {new Date(r.created_at).toLocaleTimeString()}
                              </span>
                            </td>
                            <td className="py-2.5 pr-3">
                              <p className="font-semibold">{r.path}</p>
                              {r.page_title && (
                                <p className={`max-w-[180px] truncate text-[10px] ${mutedCls}`}>{r.page_title}</p>
                              )}
                            </td>
                            <td className="py-2.5 pr-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span>{[r.city, r.country].filter(Boolean).join(", ") || "Unknown"}</span>
                                <span
                                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                    r.is_returning ? "bg-violet-500/15 text-violet-400" : "bg-accent/15 text-accent"
                                  }`}
                                >
                                  {r.is_returning ? "Returning" : "New"}
                                </span>
                              </div>
                              {r.isp && <p className={`text-[10px] ${mutedCls}`}>{r.isp}</p>}
                            </td>
                            <td className="py-2.5 pr-3">
                              <p>{r.device_type} · {r.browser}</p>
                              <p className={`text-[10px] ${mutedCls}`}>{r.os}{r.screen_resolution ? ` · ${r.screen_resolution}` : ""}</p>
                            </td>
                            <td className="py-2.5 pr-3">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 w-14 overflow-hidden rounded-full bg-neutral-500/20">
                                  <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, r._maxScroll)}%` }} />
                                </div>
                                <span className="font-semibold">{r._maxScroll}%</span>
                              </div>
                              <p className={`text-[10px] ${mutedCls}`}>{durSec}s · {r._maxClicks} click(s)</p>
                            </td>
                            <td className="py-2.5 pr-3">
                              <p className="max-w-[160px] truncate">{r.utm_source || r.referrer || "Direct"}</p>
                              {r._lastCta && (
                                <span className="mt-0.5 inline-block max-w-[160px] truncate rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                                  CTA: {r._lastCta}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 text-right">
                              <ChevronDown
                                size={14}
                                className={`ml-auto transition-transform ${isOpen ? "rotate-180 text-accent" : mutedCls}`}
                              />
                            </td>
                          </tr>
                          {isOpen && (
                            <tr>
                              <td colSpan={7} className={`p-4 ${softBg}`}>
                                <div className="grid gap-3 text-[11px] sm:grid-cols-2 lg:grid-cols-4">
                                  <div>
                                    <p className={`font-bold uppercase tracking-wider ${mutedCls}`}>Session &amp; Visitor</p>
                                    <p className="mt-1 font-mono text-[10px]">{r.session_id || "—"}</p>
                                    <p className={mutedCls}>Type: {r.is_returning ? "Returning visitor" : "First-time visitor"}</p>
                                    <p className={mutedCls}>Events captured: {r._eventsCount}</p>
                                  </div>
                                  <div>
                                    <p className={`font-bold uppercase tracking-wider ${mutedCls}`}>Screen &amp; Environment</p>
                                    <p className="mt-1">Screen: {r.screen_resolution || "—"} | Viewport: {r.viewport || "—"}</p>
                                    <p className={mutedCls}>TZ: {r.timezone || "—"} · Lang: {r.language || "—"}</p>
                                    <p className={mutedCls}>Load speed: {r.page_load_ms ? `${r.page_load_ms} ms` : "—"} · Theme: {r.theme || "—"}</p>
                                  </div>
                                  <div>
                                    <p className={`font-bold uppercase tracking-wider ${mutedCls}`}>Acquisition / UTM</p>
                                    <p className="mt-1 truncate">Referrer: {r.referrer || "Direct"}</p>
                                    <p className={mutedCls}>
                                      UTM: {[r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join(" / ") || "—"}
                                    </p>
                                    {(r.gclid || r.fbclid) && (
                                      <p className="text-accent">Ad Click ID: {r.gclid ? "Google (gclid)" : "Meta (fbclid)"}</p>
                                    )}
                                  </div>
                                  <div>
                                    <p className={`font-bold uppercase tracking-wider ${mutedCls}`}>Geo &amp; Actions</p>
                                    <p className="mt-1">ISP: {r.isp || "—"}</p>
                                    <p className={mutedCls}>
                                      Coords: {typeof r.lat === "number" ? `${r.lat.toFixed(2)}, ${r.lng.toFixed(2)}` : "—"}
                                    </p>
                                    <p className={mutedCls}>Last CTA: {r._lastCta || "None"}</p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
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
