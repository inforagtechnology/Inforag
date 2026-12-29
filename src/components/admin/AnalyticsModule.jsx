import { useMemo, useState } from "react";
import { Activity, Download, Globe, MapPin, Search, TrendingUp, Users } from "lucide-react";
import { exportCsv } from "../../lib/adminApi.js";

const SUB_TABS = [
  { id: "live", label: "Live Visitors", icon: Activity },
  { id: "pages", label: "Traffic & Pages", icon: TrendingUp },
  { id: "funnel", label: "Funnel, Bounce & Peaks", icon: Users },
  { id: "map", label: "World Map & Cities", icon: Globe },
];

// Simple equirectangular projection for interactive SVG world map (800 x 380)
function projectGeo(lat, lng) {
  const x = ((Number(lng) + 180) / 360) * 800;
  const y = ((90 - Number(lat)) / 180) * 380;
  return { x, y };
}

export default function AnalyticsModule({ darkMode, subTab, onSubTabChange, events = [] }) {
  const activeSub = SUB_TABS.some((t) => t.id === subTab) ? subTab : "live";
  const [filterMode, setFilterMode] = useState("all");
  const [search, setSearch] = useState("");
  const [deviceFilter, setDeviceFilter] = useState("all");

  const cardCls = darkMode
    ? "border-white/10 bg-[#141414] text-white"
    : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist";
  const inputCls = darkMode
    ? "border-white/15 bg-white/5 text-white placeholder-white/40 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";

  const humanEvents = useMemo(() => events.filter((e) => !e.is_bot), [events]);

  // 1) Live Visitors (last 30 mins)
  const liveRows = useMemo(() => {
    const thirtyAgo = Date.now() - 30 * 60 * 1000;
    const recent = humanEvents.filter((e) => new Date(e.created_at).getTime() >= thirtyAgo);
    const q = search.trim().toLowerCase();
    return recent.filter((e) => {
      if (filterMode === "exact_location" && !e.city) return false;
      if (filterMode === "returning" && !e.is_returning) return false;
      if (deviceFilter !== "all" && e.device_type !== deviceFilter) return false;
      if (q) {
        const hay = `${e.path} ${e.city} ${e.country} ${e.browser} ${e.os} ${e.referrer} ${e.utm_source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [humanEvents, filterMode, deviceFilter, search]);

  // 2) Traffic & Pages aggregation
  const pageRows = useMemo(() => {
    const map = new Map();
    humanEvents
      .filter((e) => e.event_type === "pageview")
      .forEach((e) => {
        if (!map.has(e.path)) {
          map.set(e.path, { path: e.path, views: 0, visitors: new Set(), totalDur: 0, totalScroll: 0, bounces: 0 });
        }
        const row = map.get(e.path);
        row.views += 1;
        row.visitors.add(e.visitor_id || e.session_id);
        row.totalDur += Number(e.duration_ms || 0);
        row.totalScroll += Number(e.scroll_depth_pct || 0);
        if (Number(e.duration_ms || 0) < 10000 && Number(e.click_count || 0) === 0) row.bounces += 1;
      });
    return [...map.values()]
      .map((r) => ({
        path: r.path,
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
      if (list.some((x) => x.path.startsWith("/services") || x.path.startsWith("/blog") || x.path.startsWith("/works"))) visitedServicesOrBlog++;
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

    return {
      steps: [
        { label: "Total Sessions", count: total },
        { label: "Engaged (40% scroll / 15s+)", count: engaged },
        { label: "Explored Services / Blog / Works", count: visitedServicesOrBlog },
        { label: "Reached Contact Page", count: visitedContact },
        { label: "Clicked CTA / Chatbot", count: clickedCta },
      ],
      hours,
      days,
    };
  }, [humanEvents]);

  // 4) Geo / Cities / ISPs
  const geoData = useMemo(() => {
    const cityMap = new Map();
    const pins = [];
    humanEvents.forEach((e) => {
      const key = `${e.city || "Unknown"}, ${e.country || "Unknown"}`;
      if (!cityMap.has(key)) {
        cityMap.set(key, { city: e.city || "Unknown", country: e.country || "Unknown", isp: e.isp || "—", count: 0 });
      }
      cityMap.get(key).count += 1;
      if (typeof e.lat === "number" && typeof e.lng === "number" && pins.length < 80) {
        pins.push({ lat: e.lat, lng: e.lng, label: key });
      }
    });
    return {
      cities: [...cityMap.values()].sort((a, b) => b.count - a.count).slice(0, 25),
      pins,
    };
  }, [humanEvents]);

  const maxHour = Math.max(1, ...funnelData.hours);
  const maxDay = Math.max(1, ...funnelData.days);
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">First-Party Analytics</h2>
          <p className={`text-xs sm:text-sm ${mutedCls}`}>
            Zero Google Analytics. Automatic bot filtering routes crawlers to SEO Console → Crawler Monitor.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            exportCsv(
              `inforag-analytics-${activeSub}.csv`,
              activeSub === "pages"
                ? pageRows
                : liveRows.map((r) => ({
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
        <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                ["all", "All (30m)"],
                ["exact_location", "Exact Location"],
                ["returning", "Returning"],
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
                placeholder="Search path, city, browser..."
                className={`w-full rounded-full border py-1.5 pl-9 pr-3 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
          </div>

          {liveRows.length === 0 ? (
            <p className={`rounded-xl p-8 text-center text-xs ${softBg} ${mutedCls}`}>
              No visitor activity in the last 30 minutes matching your filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className={`border-b border-inherit text-[10px] uppercase tracking-wider ${mutedCls}`}>
                  <tr>
                    <th className="py-2.5 pr-3">Time</th>
                    <th className="py-2.5 pr-3">Path</th>
                    <th className="py-2.5 pr-3">Location</th>
                    <th className="py-2.5 pr-3">Device / Browser</th>
                    <th className="py-2.5 pr-3">Scroll</th>
                    <th className="py-2.5">Source / UTM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-inherit">
                  {liveRows.slice(0, 60).map((r) => (
                    <tr key={r.id}>
                      <td className={`py-2.5 pr-3 whitespace-nowrap ${mutedCls}`}>
                        {new Date(r.created_at).toLocaleTimeString()}
                      </td>
                      <td className="py-2.5 pr-3 font-medium">{r.path}</td>
                      <td className="py-2.5 pr-3">{[r.city, r.country].filter(Boolean).join(", ") || "—"}</td>
                      <td className="py-2.5 pr-3">
                        {r.device_type} · {r.browser} ({r.os})
                      </td>
                      <td className="py-2.5 pr-3">{r.scroll_depth_pct || 0}%</td>
                      <td className={`py-2.5 ${mutedCls}`}>{r.utm_source || r.referrer || "Direct"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 2) TRAFFIC & PAGES */}
      {activeSub === "pages" && (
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
      )}

      {/* 3) FUNNEL, BOUNCE & PEAKS */}
      {activeSub === "funnel" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={`rounded-2xl border p-5 ${cardCls}`}>
            <h3 className="text-sm font-semibold">Conversion Funnel</h3>
            <div className="mt-4 space-y-3">
              {funnelData.steps.map((s) => {
                const base = Math.max(1, funnelData.steps[0].count);
                const pct = Math.round((s.count / base) * 100);
                return (
                  <div key={s.label}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{s.label}</span>
                      <span className={mutedCls}>
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div className={`mt-1.5 h-2.5 overflow-hidden rounded-full ${softBg}`}>
                      <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.max(2, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`space-y-6 rounded-2xl border p-5 ${cardCls}`}>
            <div>
              <h3 className="text-sm font-semibold">Hourly Activity Heatmap</h3>
              <div className="mt-3 grid grid-cols-12 gap-1.5">
                {funnelData.hours.map((v, h) => {
                  const alpha = v === 0 ? 0.08 : 0.25 + (v / maxHour) * 0.75;
                  return (
                    <div
                      key={h}
                      title={`${h}:00 — ${v} views`}
                      className="flex h-9 items-center justify-center rounded-md text-[10px] font-semibold"
                      style={{
                        backgroundColor: `rgba(218, 120, 68, ${alpha})`,
                        color: alpha > 0.55 ? "#0A0A0A" : darkMode ? "#fff" : "#111",
                      }}
                    >
                      {h}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold">Daily Activity Heatmap</h3>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {funnelData.days.map((v, d) => {
                  const alpha = v === 0 ? 0.08 : 0.25 + (v / maxDay) * 0.75;
                  return (
                    <div
                      key={dayNames[d]}
                      title={`${dayNames[d]} — ${v} views`}
                      className="flex h-12 flex-col items-center justify-center rounded-lg text-[10px] font-semibold"
                      style={{
                        backgroundColor: `rgba(218, 120, 68, ${alpha})`,
                        color: alpha > 0.55 ? "#0A0A0A" : darkMode ? "#fff" : "#111",
                      }}
                    >
                      <span>{dayNames[d]}</span>
                      <span className="opacity-75">{v}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4) WORLD MAP & CITIES */}
      {activeSub === "map" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className={`rounded-2xl border p-5 lg:col-span-7 ${cardCls}`}>
            <h3 className="text-sm font-semibold">Live Visitor Geography</h3>
            <p className={`text-xs ${mutedCls}`}>IP geolocation via edge headers + ipwho.is / ip-api.com fallback</p>
            <div className={`mt-4 overflow-hidden rounded-xl border border-inherit p-2 ${darkMode ? "bg-[#0D0D0D]" : "bg-[#F3F4F6]"}`}>
              <svg viewBox="0 0 800 380" className="h-auto w-full" aria-label="World visitor map">
                {/* Simplified subtle gridlines */}
                {[95, 190, 285].map((y) => (
                  <line key={y} x1="0" y1={y} x2="800" y2={y} stroke={darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"} strokeDasharray="4 4" />
                ))}
                {[160, 320, 480, 640].map((x) => (
                  <line key={x} x1={x} y1="0" x2={x} y2="380" stroke={darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"} strokeDasharray="4 4" />
                ))}
                {/* Abstract continent silhouettes */}
                <path d="M80,70 L210,60 L235,140 L195,210 L130,220 L95,155 Z" fill={darkMode ? "#1E1E1E" : "#DFE3E8"} />
                <path d="M210,220 L275,235 L265,335 L220,355 L195,295 Z" fill={darkMode ? "#1E1E1E" : "#DFE3E8"} />
                <path d="M365,65 L495,55 L520,125 L435,145 L360,120 Z" fill={darkMode ? "#1E1E1E" : "#DFE3E8"} />
                <path d="M375,155 L480,155 L495,275 L430,320 L385,255 Z" fill={darkMode ? "#1E1E1E" : "#DFE3E8"} />
                <path d="M495,70 L690,85 L710,195 L595,220 L515,175 Z" fill={darkMode ? "#1E1E1E" : "#DFE3E8"} />
                <path d="M625,255 L725,255 L730,325 L640,320 Z" fill={darkMode ? "#1E1E1E" : "#DFE3E8"} />

                {geoData.pins.map((pin, idx) => {
                  const { x, y } = projectGeo(pin.lat, pin.lng);
                  return (
                    <g key={idx}>
                      <circle cx={x} cy={y} r="10" fill="#DA7844" opacity="0.22">
                        <animate attributeName="r" values="6;14;6" dur="2.8s" repeatCount="indefinite" />
                      </circle>
                      <circle cx={x} cy={y} r="4.2" fill="#DA7844" stroke="#FFFFFF" strokeWidth="1.2">
                        <title>{pin.label}</title>
                      </circle>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 lg:col-span-5 ${cardCls}`}>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <MapPin size={15} className="text-accent" /> Top Cities &amp; ISPs
            </h3>
            <div className="mt-4 space-y-2.5">
              {geoData.cities.length === 0 ? (
                <p className={`text-xs ${mutedCls}`}>No geolocated visits yet (requires live deployment / `/api/track`).</p>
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
