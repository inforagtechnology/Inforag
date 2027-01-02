import { useMemo, useState } from "react";
import {
  Activity,
  ChevronDown,
  Clock,
  Globe,
  Laptop,
  MapPin,
  MousePointerClick,
  Search,
  Smartphone,
  Tablet,
} from "lucide-react";

const WINDOWS = [
  { id: "5m", label: "5m Live", ms: 5 * 60 * 1000 },
  { id: "30m", label: "30m", ms: 30 * 60 * 1000 },
  { id: "24h", label: "24h", ms: 24 * 60 * 60 * 1000 },
];

function formatRelative(ts) {
  const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  return `${hr}h ${min % 60}m ago`;
}

function formatDuration(ms) {
  const totalSec = Math.round((ms || 0) / 1000);
  if (totalSec <= 0) return "0s";
  if (totalSec < 60) return `${totalSec}s`;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}m ${s}s`;
}

function formatSource(ev) {
  if (ev.utm_source) {
    return ev.utm_medium ? `${ev.utm_source} / ${ev.utm_medium}` : ev.utm_source;
  }
  if (ev.gclid) return "Google Ads (gclid)";
  if (ev.fbclid) return "Meta Ads (fbclid)";
  if (ev.referrer) {
    try {
      const host = new URL(ev.referrer).hostname.replace(/^www\./, "");
      return host || "Direct";
    } catch {
      return ev.referrer.slice(0, 28);
    }
  }
  return "Direct";
}

function DeviceIcon({ type }) {
  if (type === "mobile") return <Smartphone size={14} />;
  if (type === "tablet") return <Tablet size={14} />;
  return <Laptop size={14} />;
}

export default function LiveVisitorsView({ darkMode, events = [], onExportSessions }) {
  const [windowId, setWindowId] = useState("30m");
  const [filterMode, setFilterMode] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const cardCls = darkMode
    ? "border-white/10 bg-[#141414] text-white"
    : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist";
  const inputCls = darkMode
    ? "border-white/15 bg-[#141414] text-white placeholder-white/40 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";

  // Deduplicate real human events into truthful sessions (one row per visitor session, zero fake values)
  const aggregated = useMemo(() => {
    const now = Date.now();
    const activeCutoff = now - 5 * 60 * 1000;
    const winMs = WINDOWS.find((w) => w.id === windowId)?.ms || 30 * 60 * 1000;
    const cutoff = now - winMs;

    const sessionMap = new Map();

    for (const e of events) {
      if (e.is_bot) continue;
      const ts = new Date(e.created_at).getTime();
      if (!Number.isFinite(ts) || ts < cutoff) continue;

      const sid = e.session_id || e.visitor_id || e.id;
      let rec = sessionMap.get(sid);
      if (!rec) {
        rec = {
          id: sid,
          visitorId: e.visitor_id || "",
          firstTs: ts,
          lastTs: ts,
          currentPath: e.path || "/",
          pageTitle: e.page_title || "",
          pathsMap: new Map(),
          pageviews: 0,
          maxScroll: 0,
          maxDurationMs: 0,
          maxClicks: 0,
          pageLoadMs: 0,
          lastClickedCta: "",
          city: "",
          country: "",
          isp: "",
          deviceType: e.device_type || "unknown",
          browser: e.browser || "Unknown",
          os: e.os || "Unknown",
          screenResolution: e.screen_resolution || "",
          viewport: e.viewport || "",
          timezone: e.timezone || "",
          language: e.language || "",
          referrer: e.referrer || "",
          utm_source: e.utm_source || "",
          utm_medium: e.utm_medium || "",
          utm_campaign: e.utm_campaign || "",
          gclid: e.gclid || "",
          fbclid: e.fbclid || "",
          isReturning: Boolean(e.is_returning),
        };
        sessionMap.set(sid, rec);
      }

      if (ts < rec.firstTs) rec.firstTs = ts;
      if (ts >= rec.lastTs) {
        rec.lastTs = ts;
        if (e.path) rec.currentPath = e.path;
        if (e.page_title) rec.pageTitle = e.page_title;
        if (e.viewport) rec.viewport = e.viewport;
      }

      // Per-path true engagement (max of ping + pageview)
      if (e.path) {
        const prev = rec.pathsMap.get(e.path) || { path: e.path, scroll: 0, dur: 0, clicks: 0, lastTs: ts };
        prev.scroll = Math.max(prev.scroll, Number(e.scroll_depth_pct || 0));
        prev.dur = Math.max(prev.dur, Number(e.duration_ms || 0));
        prev.clicks = Math.max(prev.clicks, Number(e.click_count || 0));
        if (ts > prev.lastTs) prev.lastTs = ts;
        rec.pathsMap.set(e.path, prev);
      }

      if (e.event_type === "pageview") rec.pageviews += 1;
      if (e.last_clicked_cta) rec.lastClickedCta = e.last_clicked_cta;
      if (Number(e.page_load_ms) > 0 && (rec.pageLoadMs === 0 || Number(e.page_load_ms) < rec.pageLoadMs)) {
        rec.pageLoadMs = Number(e.page_load_ms);
      }
      if (!rec.city && e.city) rec.city = e.city;
      if (!rec.country && e.country) rec.country = e.country;
      if (!rec.isp && e.isp) rec.isp = e.isp;
      if (!rec.referrer && e.referrer) rec.referrer = e.referrer;
      if (!rec.utm_source && e.utm_source) rec.utm_source = e.utm_source;
      if (!rec.utm_medium && e.utm_medium) rec.utm_medium = e.utm_medium;
      if (!rec.utm_campaign && e.utm_campaign) rec.utm_campaign = e.utm_campaign;
      if (!rec.gclid && e.gclid) rec.gclid = e.gclid;
      if (!rec.fbclid && e.fbclid) rec.fbclid = e.fbclid;
      if (e.is_returning) rec.isReturning = true;
    }

    const allSessions = [...sessionMap.values()].map((rec) => {
      const journey = [...rec.pathsMap.values()].sort((a, b) => a.lastTs - b.lastTs);
      const totalDur = journey.reduce((acc, p) => acc + p.dur, 0);
      const maxScroll = journey.reduce((acc, p) => Math.max(acc, p.scroll), 0);
      const totalClicks = journey.reduce((acc, p) => acc + p.clicks, 0);
      return {
        ...rec,
        journey,
        pagesCount: journey.length || 1,
        maxScroll,
        totalDurationMs: totalDur,
        totalClicks,
        isActiveNow: rec.lastTs >= activeCutoff,
        sourceLabel: formatSource(rec),
      };
    });

    allSessions.sort((a, b) => b.lastTs - a.lastTs);

    const activeNowCount = allSessions.filter((s) => s.isActiveNow).length;
    const avgScroll = allSessions.length
      ? Math.round(allSessions.reduce((acc, s) => acc + s.maxScroll, 0) / allSessions.length)
      : 0;
    const avgDurMs = allSessions.length
      ? Math.round(allSessions.reduce((acc, s) => acc + s.totalDurationMs, 0) / allSessions.length)
      : 0;

    // Count unique sessions per browser/OS (not raw event rows!)
    const browserMap = new Map();
    const osMap = new Map();
    allSessions.forEach((s) => {
      if (s.browser) browserMap.set(s.browser, (browserMap.get(s.browser) || 0) + 1);
      if (s.os) osMap.set(s.os, (osMap.get(s.os) || 0) + 1);
    });

    const q = search.trim().toLowerCase();
    const filtered = allSessions.filter((s) => {
      if (filterMode === "exact_location" && !s.city && !s.country) return false;
      if (filterMode === "returning" && !s.isReturning) return false;
      if (filterMode === "engaged" && s.maxScroll < 40 && s.totalDurationMs < 15000) return false;
      if (deviceFilter !== "all" && s.deviceType !== deviceFilter) return false;
      if (q) {
        const hay = `${s.currentPath} ${s.city} ${s.country} ${s.isp} ${s.browser} ${s.os} ${s.timezone} ${s.sourceLabel} ${s.utm_campaign}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      allSessions,
      filtered,
      activeNowCount,
      avgScroll,
      avgDurMs,
      topBrowsers: [...browserMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
      topOs: [...osMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
    };
  }, [events, windowId, filterMode, deviceFilter, search]);

  // Keep parent CSV export accurate with deduplicated sessions
  useMemo(() => {
    if (onExportSessions) onExportSessions(aggregated.filtered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aggregated.filtered]);

  return (
    <div className="space-y-4">
      {/* Live KPI Summary Strip (100% Real, Deduplicated Sessions) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={`rounded-2xl border p-4 ${cardCls}`}>
          <p className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
            <span
              className={`h-2 w-2 rounded-full ${
                aggregated.activeNowCount > 0 ? "animate-pulse bg-emerald-500" : "bg-neutral-400"
              }`}
            />
            Active Now (5m)
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight">{aggregated.activeNowCount}</p>
        </div>
        <div className={`rounded-2xl border p-4 ${cardCls}`}>
          <p className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
            <Activity size={12} className="text-accent" /> Visitors ({windowId})
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight">{aggregated.allSessions.length}</p>
        </div>
        <div className={`rounded-2xl border p-4 ${cardCls}`}>
          <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Avg Scroll Depth</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight">{aggregated.avgScroll}%</p>
        </div>
        <div className={`rounded-2xl border p-4 ${cardCls}`}>
          <p className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
            <Clock size={12} className="text-sky-500" /> Avg Session Time
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight">{formatDuration(aggregated.avgDurMs)}</p>
        </div>
      </div>

      {/* Browser & OS (Session counts, not duplicate pings) */}
      {(aggregated.topBrowsers.length > 0 || aggregated.topOs.length > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={`rounded-2xl border p-3.5 ${cardCls}`}>
            <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Browsers (Sessions)</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {aggregated.topBrowsers.map(([b, c]) => (
                <span key={b} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${softBg}`}>
                  {b} <span className="ml-1 text-accent">{c}</span>
                </span>
              ))}
            </div>
          </div>
          <div className={`rounded-2xl border p-3.5 ${cardCls}`}>
            <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>OS (Sessions)</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {aggregated.topOs.map(([o, c]) => (
                <span key={o} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${softBg}`}>
                  {o} <span className="ml-1 text-accent">{c}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Live Visitors Panel */}
      <div className={`space-y-4 rounded-2xl border p-4 sm:p-5 ${cardCls}`}>
        {/* Filters */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* Time window */}
            <div className={`inline-flex rounded-full border border-inherit p-0.5`}>
              {WINDOWS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWindowId(w.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    windowId === w.id ? "bg-accent text-ink" : mutedCls
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>

            {[
              ["all", "All"],
              ["exact_location", "Geo Resolved"],
              ["returning", "Returning"],
              ["engaged", "Engaged"],
            ].map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilterMode(id)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  filterMode === id ? "bg-ink text-white dark:bg-white dark:text-ink" : `${softBg} ${mutedCls}`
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

          <div className="relative w-full lg:w-64">
            <Search size={14} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedCls}`} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search path, city, source, ISP..."
              className={`w-full rounded-full border py-1.5 pl-9 pr-3 text-xs focus:outline-none ${inputCls}`}
            />
          </div>
        </div>

        {/* Truthful Session List */}
        {aggregated.filtered.length === 0 ? (
          <div className={`rounded-xl p-8 text-center text-xs ${softBg} ${mutedCls}`}>
            No real human visitor sessions in the last <strong>{windowId}</strong> matching your filters.
          </div>
        ) : (
          <div className="space-y-2.5">
            {aggregated.filtered.slice(0, 60).map((s) => {
              const isOpen = expandedId === s.id;
              const hasGeo = Boolean(s.city || s.country);
              const locText = hasGeo
                ? [s.city, s.country].filter(Boolean).join(", ")
                : s.timezone
                  ? `TZ: ${s.timezone}`
                  : "Location unavailable";

              return (
                <div
                  key={s.id}
                  className={`overflow-hidden rounded-xl border border-inherit transition-colors ${
                    darkMode ? "bg-white/[0.02] hover:bg-white/[0.04]" : "bg-paper hover:bg-mist/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : s.id)}
                    className="grid w-full grid-cols-1 items-center gap-3 p-3.5 text-left md:grid-cols-[1.5fr_1.1fr_1fr_1fr_auto]"
                  >
                    {/* Current Page + Status */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            s.isActiveNow ? "animate-pulse bg-emerald-500" : "bg-neutral-400"
                          }`}
                          title={s.isActiveNow ? "Active in last 5 min" : "Recent session"}
                        />
                        <span className="truncate text-xs font-semibold">{s.currentPath}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                            s.isReturning
                              ? "bg-amber-500/15 text-amber-500"
                              : "bg-emerald-500/15 text-emerald-500"
                          }`}
                        >
                          {s.isReturning ? "Returning" : "New"}
                        </span>
                      </div>
                      <p className={`mt-1 text-[11px] ${mutedCls}`}>
                        {formatRelative(s.lastTs)} · {s.pagesCount} {s.pagesCount === 1 ? "page" : "pages"} · {s.sourceLabel}
                      </p>
                    </div>

                    {/* Location (honest!) */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <MapPin size={13} className={hasGeo ? "shrink-0 text-accent" : `shrink-0 ${mutedCls}`} />
                      <span className={`truncate ${hasGeo ? "" : mutedCls}`}>{locText}</span>
                    </div>

                    {/* Device */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="shrink-0 text-accent">
                        <DeviceIcon type={s.deviceType} />
                      </span>
                      <span className="truncate">
                        {s.browser} · {s.os}
                      </span>
                    </div>

                    {/* Real Engagement: Scroll Bar + Time + Clicks */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span>{s.maxScroll}% scroll</span>
                        <span className={mutedCls}>
                          {formatDuration(s.totalDurationMs)} · {s.totalClicks} clicks
                        </span>
                      </div>
                      <div className={`h-1.5 overflow-hidden rounded-full ${darkMode ? "bg-white/10" : "bg-neutral-200"}`}>
                        <div
                          className="h-full rounded-full bg-accent transition-all"
                          style={{ width: `${Math.min(100, s.maxScroll)}%` }}
                        />
                      </div>
                    </div>

                    <ChevronDown
                      size={15}
                      className={`hidden transition-transform md:block ${mutedCls} ${isOpen ? "rotate-180 text-accent" : ""}`}
                    />
                  </button>

                  {/* Expanded Verified Details */}
                  {isOpen && (
                    <div className={`space-y-3 border-t border-inherit px-4 py-3.5 text-xs ${softBg}`}>
                      {/* Journey */}
                      <div>
                        <p className={`mb-1.5 text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>
                          Page Journey ({s.journey.length})
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {s.journey.map((step, i) => (
                            <span
                              key={`${step.path}-${i}`}
                              className={`inline-flex items-center gap-1 rounded-lg border border-inherit px-2.5 py-1 text-[11px] ${cardCls}`}
                            >
                              <span className="font-semibold">{step.path}</span>
                              <span className={mutedCls}>
                                ({step.scroll}% · {formatDuration(step.dur)})
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        <div className={`rounded-lg border border-inherit p-2.5 ${cardCls}`}>
                          <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>ISP / Network</p>
                          <p className="mt-0.5 truncate font-medium">{s.isp || "Unavailable (local/proxy)"}</p>
                        </div>
                        <div className={`rounded-lg border border-inherit p-2.5 ${cardCls}`}>
                          <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>Screen / Viewport</p>
                          <p className="mt-0.5 font-medium">
                            {s.screenResolution || "—"} {s.viewport ? `(${s.viewport})` : ""}
                          </p>
                        </div>
                        <div className={`rounded-lg border border-inherit p-2.5 ${cardCls}`}>
                          <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>Page Load Speed</p>
                          <p className="mt-0.5 font-medium">{s.pageLoadMs > 0 ? `${s.pageLoadMs} ms` : "Not reported"}</p>
                        </div>
                        <div className={`rounded-lg border border-inherit p-2.5 ${cardCls}`}>
                          <p className={`text-[10px] font-bold uppercase ${mutedCls}`}>Timezone &amp; Language</p>
                          <p className="mt-0.5 truncate font-medium">
                            {s.timezone || "—"} · {s.language || "—"}
                          </p>
                        </div>
                      </div>

                      {(s.lastClickedCta || s.utm_campaign) && (
                        <div className="flex flex-wrap gap-3 text-[11px]">
                          {s.lastClickedCta && (
                            <span className="inline-flex items-center gap-1 font-semibold text-accent">
                              <MousePointerClick size={12} /> CTA: {s.lastClickedCta}
                            </span>
                          )}
                          {s.utm_campaign && (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                              <Globe size={12} /> Campaign: {s.utm_campaign}
                            </span>
                          )}
                        </div>
                      )}

                      <p className={`font-mono text-[10px] ${mutedCls}`}>
                        Session: {s.id} · Bot-filtered real browser event stream
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className={`text-[11px] ${mutedCls}`}>
          Sessions are deduplicated by <code>session_id</code> (combining <code>pageview</code> + <code>ping</code> max scroll &amp; duration). Fields like city/ISP appear only when resolved by the edge API — never guessed or mocked.
        </p>
      </div>
    </div>
  );
}
