import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, ArrowRight, Bot, CheckCircle2, Copy, Download, FileCode2, Plus, Save, SearchCheck, Trash2 } from "lucide-react";
import { saveSiteSettings } from "../../lib/adminApi.js";
import { computeSeoScore } from "../../lib/blogSeo.js";

const STATIC_PATHS = [
  "/",
  "/company",
  "/services",
  "/services/ai-automation",
  "/services/digital-marketing",
  "/services/seo-content-marketing",
  "/services/branding-creative",
  "/services/ecommerce-growth",
  "/services/websites-landing-pages",
  "/works",
  "/blog",
  "/careers",
  "/contact",
];

export default function SeoConsoleModule({
  darkMode,
  blogs = [],
  pages = [],
  events = [],
  crawlers = [],
  settings,
  onEditBlog,
  onRefresh,
}) {
  const [sub, setSub] = useState("audit"); // 'audit' | 'inspector' | '404' | 'crawlers' | 'sitemap'
  const [inspectPath, setInspectPath] = useState("/");
  const [copied, setCopied] = useState(false);
  const [robotsDraft, setRobotsDraft] = useState(
    settings?.robotsTxt || "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nSitemap: https://www.inforag.com/sitemap.xml\n"
  );
  const [robotsNotice, setRobotsNotice] = useState("");
  const [savingRobots, setSavingRobots] = useState(false);
  const [redirFrom, setRedirFrom] = useState("");
  const [redirTo, setRedirTo] = useState("");
  const redirects = Array.isArray(settings?.redirects) ? settings.redirects : [];

  useEffect(() => {
    setRobotsDraft(
      settings?.robotsTxt || "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nSitemap: https://www.inforag.com/sitemap.xml\n"
    );
  }, [settings?.robotsTxt]);

  const cardCls = darkMode ? "border-white/10 bg-[#141414] text-white" : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist";
  const inputCls = darkMode
    ? "border-white/15 bg-[#0A0A0A] text-white focus:border-accent"
    : "border-neutral-300 bg-white text-ink focus:border-accent";

  const auditRows = useMemo(() => {
    const blogAudits = blogs.map((b) => {
      const res = computeSeoScore(b);
      const missing = res.checks.filter((c) => !c.ok).map((c) => c.label);
      return {
        id: b.id,
        path: `/blog/${b.category || "ai-automation"}/${b.slug}`,
        title: b.meta_title || b.title,
        desc: b.meta_description || b.excerpt || "",
        score: res.score,
        missing,
        type: "Blog",
      };
    });
    const pageAudits = pages.map((p) => {
      const missing = [];
      let score = 100;
      if (!p.meta_title) { score -= 25; missing.push("Missing meta title"); }
      if (!p.meta_description) { score -= 25; missing.push("Missing meta description"); }
      return {
        id: p.id,
        path: `/p/${p.slug}`,
        title: p.meta_title || p.title,
        desc: p.meta_description || "",
        score,
        missing,
        type: "Page",
      };
    });
    return [...blogAudits, ...pageAudits];
  }, [blogs, pages]);

  const duplicates = useMemo(() => {
    const seen = new Map();
    auditRows.forEach((r) => {
      const key = String(r.title || "").trim().toLowerCase();
      if (!key) return;
      if (!seen.has(key)) seen.set(key, []);
      seen.get(key).push(r.path);
    });
    return [...seen.entries()].filter(([, paths]) => paths.length > 1);
  }, [auditRows]);

  const avgScore = auditRows.length
    ? Math.round(auditRows.reduce((s, r) => s + r.score, 0) / auditRows.length)
    : 0;

  const scoreDistribution = useMemo(
    () => [
      { label: "Healthy (80–100)", count: auditRows.filter((r) => r.score >= 80).length, color: "#10B981" },
      { label: "Needs Work (50–79)", count: auditRows.filter((r) => r.score >= 50 && r.score < 80).length, color: "#F59E0B" },
      { label: "Critical (0–49)", count: auditRows.filter((r) => r.score < 50).length, color: "#F43F5E" },
    ],
    [auditRows]
  );

  const crawlerStats = useMemo(() => {
    const map = new Map();
    crawlers.forEach((c) => map.set(c.bot_name || "Unknown", (map.get(c.bot_name || "Unknown") || 0) + 1));
    return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [crawlers]);

  const gridStroke = darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const tickColor = darkMode ? "#9CA3AF" : "#6B7280";
  const barCursor = { fill: darkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)" };
  const tooltipStyle = {
    backgroundColor: darkMode ? "#1A1A1A" : "#FFFFFF",
    border: darkMode ? "1px solid rgba(255,255,255,0.12)" : "1px solid #E5E7EB",
    borderRadius: "12px",
    fontSize: "12px",
    color: darkMode ? "#FFFFFF" : "#0A0A0A",
  };

  const hits404 = useMemo(
    () => events.filter((e) => e.event_type === "404").slice(0, 60),
    [events]
  );

  const sitemapXml = useMemo(() => {
    const origin = "https://www.inforag.com";
    const urls = [
      ...STATIC_PATHS.map((p) => ({ loc: `${origin}${p}`, lastmod: new Date().toISOString().split("T")[0], priority: p === "/" ? "1.0" : "0.8" })),
      ...pages.filter((p) => p.is_visible).map((p) => ({ loc: `${origin}/p/${p.slug}`, lastmod: String(p.updated_at || new Date().toISOString()).split("T")[0], priority: "0.7" })),
      ...blogs.filter((b) => b.published || b.status === "published").map((b) => ({
        loc: `${origin}/blog/${b.category || "ai-automation"}/${b.slug}`,
        lastmod: String(b.updated_at || b.created_at || new Date().toISOString()).split("T")[0],
        priority: "0.8",
      })),
    ];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`)
      .join("\n")}\n</urlset>`;
  }, [blogs, pages]);

  const robotsTxt =
    settings?.robotsTxt ||
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nSitemap: https://www.inforag.com/sitemap.xml\n`;

  const inspected = auditRows.find((r) => r.path === inspectPath) || {
    path: inspectPath,
    title: "Inforag Technology | AI Automation & Digital Marketing",
    desc: "Inforag Technology helps businesses automate workflows with AI and grow online through digital marketing, SEO, and content.",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">SEO Console</h2>
          <p className={`text-xs ${mutedCls}`}>
            Audit, SERP preview, crawlers, sitemap &amp; robots.txt.
          </p>
        </div>
        <div className={`rounded-2xl border px-4 py-2 text-center ${cardCls}`}>
          <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Avg SEO Score</p>
          <p className={`text-xl font-bold ${avgScore >= 80 ? "text-emerald-500" : avgScore >= 50 ? "text-amber-500" : "text-rose-500"}`}>
            {avgScore}/100
          </p>
        </div>
      </div>

      <div className={`flex flex-wrap gap-1.5 rounded-2xl border p-1.5 ${cardCls}`}>
        {[
          ["audit", "SEO Audit", SearchCheck],
          ["inspector", "SERP Inspector", SearchCheck],
          ["404", "404 Monitor", AlertTriangle],
          ["redirects", "301 Redirects", ArrowRight],
          ["crawlers", "Crawler / Bot Hits", Bot],
          ["sitemap", "sitemap.xml & robots.txt", FileCode2],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSub(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ${
              sub === id ? "bg-accent text-ink" : mutedCls
            }`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {sub === "audit" && (
        <div className="space-y-4">
          {auditRows.length > 0 && (
            <div className={`rounded-2xl border p-5 ${cardCls}`}>
              <h3 className="text-sm font-semibold">SEO Health Distribution</h3>
              <div className="mt-3 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scoreDistribution} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="label" stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={barCursor} />
                    <Bar dataKey="count" name="Pages / Blogs" maxBarSize={56} radius={[8, 8, 0, 0]}>
                      {scoreDistribution.map((entry) => (
                        <Cell key={entry.label} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {duplicates.length > 0 && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-500">
              <strong>Duplicate Titles Detected:</strong>{" "}
              {duplicates.map(([t, ps]) => `"${t}" (${ps.join(", ")})`).join(" | ")}
            </div>
          )}

          <div className={`rounded-2xl border p-5 ${cardCls}`}>
            {auditRows.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No blogs or custom pages to audit yet.</p>
            ) : (
              <div className="space-y-3">
                {auditRows.map((row) => (
                  <div key={row.id} className={`flex flex-col gap-2 rounded-xl border border-inherit p-4 sm:flex-row sm:items-center sm:justify-between ${softBg}`}>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase text-accent">
                          {row.type}
                        </span>
                        <p className="truncate text-sm font-semibold">{row.title}</p>
                      </div>
                      <p className={`truncate text-[11px] ${mutedCls}`}>{row.path}</p>
                      {row.missing.length > 0 ? (
                        <p className="mt-1 text-[11px] text-amber-500">Needs fix: {row.missing.slice(0, 3).join(" · ")}</p>
                      ) : (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-500">
                          <CheckCircle2 size={12} /> All checks passing
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {row.type === "Blog" && onEditBlog && (
                        <button
                          type="button"
                          onClick={() => onEditBlog(row.id)}
                          className="rounded-lg border border-accent/40 bg-accent/15 px-3 py-1.5 text-[11px] font-bold text-accent hover:bg-accent hover:text-ink"
                        >
                          Quick Fix
                        </button>
                      )}
                      <span className={`text-lg font-bold ${row.score >= 80 ? "text-emerald-500" : row.score >= 50 ? "text-amber-500" : "text-rose-500"}`}>
                        {row.score}/100
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {sub === "inspector" && (
        <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
          <select
            value={inspectPath}
            onChange={(e) => setInspectPath(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none sm:w-96 ${inputCls}`}
          >
            {STATIC_PATHS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
            {auditRows.map((r) => (
              <option key={r.path} value={r.path}>{r.path}</option>
            ))}
          </select>

          <div className="max-w-2xl rounded-2xl border border-neutral-200 bg-white p-5 text-left">
            <p className="text-xs text-[#202124]">https://www.inforag.com{inspected.path}</p>
            <p className="mt-1 text-xl font-medium text-[#1a0dab]">{inspected.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-[#4d5156]">{inspected.desc || "No meta description set."}</p>
          </div>
        </div>
      )}

      {sub === "404" && (
        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          {hits404.length === 0 ? (
            <p className={`text-xs ${mutedCls}`}>Zero 404 hits recorded. Clean site health!</p>
          ) : (
            <div className="space-y-2">
              {hits404.map((h) => (
                <div key={h.id} className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${softBg}`}>
                  <span className="font-mono">{h.path}</span>
                  <span className={mutedCls}>{new Date(h.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {sub === "redirects" && (
        <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
          <div>
            <h3 className="text-sm font-semibold">301 / URL Redirect Manager</h3>
            <p className={`text-xs ${mutedCls}`}>Keep old URLs redirecting cleanly to new pages without losing SEO traffic.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              value={redirFrom}
              onChange={(e) => setRedirFrom(e.target.value)}
              placeholder="/old-slug"
              className={`rounded-xl border px-3 py-2 font-mono text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={redirTo}
              onChange={(e) => setRedirTo(e.target.value)}
              placeholder="/new-slug"
              className={`rounded-xl border px-3 py-2 font-mono text-xs focus:outline-none ${inputCls}`}
            />
            <button
              type="button"
              onClick={async () => {
                const from = redirFrom.trim().startsWith("/") ? redirFrom.trim() : `/${redirFrom.trim()}`;
                const to = redirTo.trim().startsWith("/") ? redirTo.trim() : `/${redirTo.trim()}`;
                if (from.length < 2 || to.length < 2) return;
                await saveSiteSettings({ ...settings, redirects: [...redirects.filter((r) => r.from !== from), { from, to }] });
                setRedirFrom("");
                setRedirTo("");
                await onRefresh?.();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink"
            >
              <Plus size={13} /> Add
            </button>
          </div>
          {redirects.length === 0 ? (
            <p className={`text-xs ${mutedCls}`}>No redirects configured yet.</p>
          ) : (
            <div className="space-y-2">
              {redirects.map((r) => (
                <div key={r.from} className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ${softBg}`}>
                  <span className="font-mono">
                    {r.from} <ArrowRight size={12} className="mx-1 inline text-accent" /> {r.to}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await saveSiteSettings({ ...settings, redirects: redirects.filter((x) => x.from !== r.from) });
                      await onRefresh?.();
                    }}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-red-500/30 text-red-500"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {sub === "crawlers" && (
        <div className="space-y-4">
          {crawlerStats.length > 0 && (
            <div className={`rounded-2xl border p-5 ${cardCls}`}>
              <h3 className="text-sm font-semibold">Crawler Hits by Bot</h3>
              <div className="mt-3 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={crawlerStats} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="name" stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} stroke={tickColor} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={barCursor} />
                    <Bar dataKey="count" name="Hits" fill="#DA7844" maxBarSize={44} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className={`rounded-2xl border p-5 ${cardCls}`}>
            {crawlers.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No crawler/bot hits logged yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className={`border-b border-inherit text-[10px] uppercase tracking-wider ${mutedCls}`}>
                    <tr>
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 pr-3">Bot</th>
                      <th className="py-2 pr-3">Path</th>
                      <th className="py-2">Country</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {crawlers.slice(0, 60).map((c) => (
                      <tr key={c.id}>
                        <td className={`py-2 pr-3 whitespace-nowrap ${mutedCls}`}>{new Date(c.created_at).toLocaleString()}</td>
                        <td className="py-2 pr-3 font-semibold text-accent">{c.bot_name}</td>
                        <td className="py-2 pr-3 font-mono">{c.path}</td>
                        <td className="py-2">{c.country || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {sub === "sitemap" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={`rounded-2xl border p-5 ${cardCls}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Dynamic sitemap.xml</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(sitemapXml);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-inherit px-2.5 py-1 text-[11px] font-semibold"
                >
                  <Copy size={12} /> {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([sitemapXml], { type: "application/xml" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "sitemap.xml";
                    a.click();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-ink"
                >
                  <Download size={12} /> Download
                </button>
              </div>
            </div>
            <pre className={`mt-3 max-h-80 overflow-auto rounded-xl p-3 font-mono text-[11px] ${softBg}`}>
              {sitemapXml}
            </pre>
          </div>

          <div className={`rounded-2xl border p-5 ${cardCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">robots.txt (editable)</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={savingRobots}
                  onClick={async () => {
                    setSavingRobots(true);
                    setRobotsNotice("");
                    try {
                      await saveSiteSettings({ ...settings, robotsTxt: robotsDraft });
                      await onRefresh?.();
                      setRobotsNotice("Saved to Supabase.");
                    } catch (e) {
                      setRobotsNotice(e.message || "Failed to save.");
                    } finally {
                      setSavingRobots(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-ink disabled:opacity-60"
                >
                  <Save size={12} /> {savingRobots ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([robotsDraft], { type: "text/plain" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "robots.txt";
                    a.click();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-inherit px-2.5 py-1 text-[11px] font-semibold"
                >
                  <Download size={12} /> Download
                </button>
              </div>
            </div>
            {robotsNotice && (
              <p className="mt-2 text-[11px] font-semibold text-emerald-500">{robotsNotice}</p>
            )}
            <textarea
              rows={10}
              value={robotsDraft}
              onChange={(e) => setRobotsDraft(e.target.value)}
              className={`mt-3 w-full rounded-xl border p-3 font-mono text-[11px] focus:outline-none ${inputCls}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
