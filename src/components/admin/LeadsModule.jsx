import { useMemo, useState } from "react";
import { CalendarClock, Download, Mail, MessageCircle, Phone, Search, Trash2 } from "lucide-react";
import { deleteLead, exportCsv, updateLead } from "../../lib/adminApi.js";

const STATUSES = ["new", "contacted", "qualified", "closed"];
const STATUS_STYLES = {
  new: "bg-accent/15 text-accent border-accent/30",
  contacted: "bg-sky-500/15 text-sky-500 border-sky-500/30",
  qualified: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  closed: "bg-neutral-500/15 text-neutral-400 border-neutral-500/30",
};

export default function LeadsModule({ darkMode, leads = [], onRefresh }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all"); // 'all' | 'contact' | 'career'
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [busyId, setBusyId] = useState(null);

  const cardCls = darkMode
    ? "border-white/10 bg-[#141414] text-white"
    : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const inputCls = darkMode
    ? "border-white/15 bg-white/5 text-white placeholder-white/40 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (typeFilter !== "all" && (l.form_type || "contact") !== typeFilter) return false;
      if (q) {
        const hay = `${l.name} ${l.email} ${l.phone} ${l.service} ${l.source_page} ${l.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, statusFilter, typeFilter, query]);

  const toWhatsAppHref = (lead) => {
    const digits = String(lead.phone || "").replace(/\D/g, "");
    if (!digits) return null;
    const text = encodeURIComponent(`Hi ${lead.name}, thank you for contacting Inforag Technology regarding ${lead.service || "your inquiry"}.`);
    return `https://wa.me/${digits}?text=${text}`;
  };

  const handleStatus = async (lead, status) => {
    setBusyId(lead.id);
    try {
      await updateLead(lead.id, { status });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNotes = async (lead) => {
    setBusyId(lead.id);
    try {
      await updateLead(lead.id, { internal_notes: notesDraft });
      await onRefresh();
      setSelectedId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (lead) => {
    if (!window.confirm(`Delete lead from ${lead.name}?`)) return;
    setBusyId(lead.id);
    try {
      await deleteLead(lead.id);
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const pipelineStats = useMemo(() => {
    const counts = { new: 0, contacted: 0, qualified: 0, closed: 0 };
    const byService = new Map();
    leads.forEach((l) => {
      if (counts[l.status] !== undefined) counts[l.status] += 1;
      const svc = l.service || "General Inquiry";
      byService.set(svc, (byService.get(svc) || 0) + 1);
    });
    return {
      counts,
      services: [...byService.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    };
  }, [leads]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Leads &amp; CRM</h2>
          <p className={`text-xs ${mutedCls}`}>
            All website inquiries in one inbox.
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportCsv("inforag-leads.csv", filtered)}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/15 px-3.5 text-xs font-bold text-accent transition-colors hover:bg-accent hover:text-ink"
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* CRM Pipeline KPI Strip + Service Demand Chart */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(statusFilter === st ? "all" : st)}
            className={`rounded-2xl border p-4 text-left transition-all ${cardCls} ${
              statusFilter === st ? "ring-2 ring-accent" : "hover:border-accent/50"
            }`}
          >
            <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>{st}</p>
            <p className="mt-1.5 text-2xl font-semibold">{pipelineStats.counts[st]}</p>
          </button>
        ))}
      </div>

      {pipelineStats.services.length > 0 && (
        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Leads by Service</h3>
            <span className={`text-[11px] font-medium ${mutedCls}`}>{leads.length} total</span>
          </div>
          <div className="mt-4 space-y-3">
            {pipelineStats.services.map((s) => {
              const pct = Math.max(8, Math.round((s.count / Math.max(1, leads.length)) * 100));
              return (
                <div key={s.name}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{s.name}</span>
                    <span className="font-bold text-accent">
                      {s.count} ({Math.round((s.count / Math.max(1, leads.length)) * 100)}%)
                    </span>
                  </div>
                  <div className={`mt-1.5 h-2 overflow-hidden rounded-full ${darkMode ? "bg-white/10" : "bg-mist"}`}>
                    <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${cardCls}`}>
        <div className="flex flex-wrap gap-1.5">
          {["all", ...STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                statusFilter === st
                  ? "bg-accent text-ink"
                  : darkMode
                    ? "bg-white/5 text-white/65 hover:text-white"
                    : "bg-mist text-neutral-600 hover:text-ink"
              }`}
            >
              {st}
            </button>
          ))}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold focus:outline-none ${inputCls}`}
          >
            <option value="all">All types</option>
            <option value="contact">Inquiries</option>
            <option value="career">Careers</option>
          </select>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedCls}`} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads..."
            className={`w-full rounded-full border py-1.5 pl-9 pr-3 text-xs focus:outline-none ${inputCls}`}
          />
        </div>
      </div>

      {/* Inbox List */}
      {filtered.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center text-xs ${cardCls} ${mutedCls}`}>
          No form leads found yet. Submissions from your Contact form will appear here automatically.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => {
            const isEditing = selectedId === lead.id;
            return (
              <div key={lead.id} className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold">{lead.name}</h3>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_STYLES[lead.status] || STATUS_STYLES.new}`}>
                        {lead.status}
                      </span>
                      <span className={`text-[11px] ${mutedCls}`}>{lead.source_page}</span>
                    </div>
                    <div className={`mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ${mutedCls}`}>
                      <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1 hover:text-accent">
                        <Mail size={12} /> {lead.email}
                      </a>
                      {lead.phone && (
                        <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 hover:text-accent">
                          <Phone size={12} /> {lead.phone}
                        </a>
                      )}
                      {lead.service && <span>Service: {lead.service}</span>}
                      {lead.budget && <span>Budget: {lead.budget}</span>}
                      <span>{new Date(lead.created_at).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {toWhatsAppHref(lead) && (
                      <a
                        href={toWhatsAppHref(lead)}
                        target="_blank"
                        rel="noreferrer"
                        title="Reply on WhatsApp"
                        className="inline-flex h-8 items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-bold text-emerald-500 hover:bg-emerald-500 hover:text-white"
                      >
                        <MessageCircle size={13} /> WhatsApp
                      </a>
                    )}
                    <label className="inline-flex items-center gap-1" title="Follow-up date">
                      <CalendarClock size={13} className={mutedCls} />
                      <input
                        type="date"
                        value={lead.metadata?.followUpDate || ""}
                        onChange={async (e) => {
                          setBusyId(lead.id);
                          try {
                            await updateLead(lead.id, {
                              metadata: { ...(lead.metadata || {}), followUpDate: e.target.value },
                            });
                            await onRefresh();
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className={`rounded-xl border px-2 py-1 text-[11px] focus:outline-none ${inputCls}`}
                      />
                    </label>
                    <select
                      value={lead.status}
                      disabled={busyId === lead.id}
                      onChange={(e) => handleStatus(lead, e.target.value)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none ${inputCls}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(lead)}
                      disabled={busyId === lead.id}
                      aria-label="Delete lead"
                      className="grid h-8 w-8 place-items-center rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {lead.message && (
                  <p className={`mt-3 whitespace-pre-wrap rounded-xl p-3 text-xs leading-relaxed ${darkMode ? "bg-white/5 text-white/85" : "bg-mist text-neutral-700"}`}>
                    {lead.message}
                  </p>
                )}

                <div className="mt-3">
                  {isEditing ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add internal follow-up notes..."
                        className={`flex-1 rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveNotes(lead)}
                        className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink hover:bg-accentDark hover:text-white"
                      >
                        Save Note
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold ${darkMode ? "border-white/15" : "border-neutral-300"}`}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(lead.id);
                        setNotesDraft(lead.internal_notes || "");
                      }}
                      className={`text-[11px] font-semibold hover:text-accent ${mutedCls}`}
                    >
                      {lead.internal_notes ? `Note: ${lead.internal_notes} (Edit)` : "+ Add internal note"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
