import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Copy,
  DatabaseBackup,
  Image as ImageIcon,
  Save,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import {
  deleteMediaItem,
  exportFullBackup,
  fetchAdminProfiles,
  invokeAdminUsers,
  saveSiteSettings,
  uploadMediaFile,
} from "../../lib/adminApi.js";

export default function EnterpriseModule({
  darkMode,
  section = "settings", // 'media' | 'settings'
  media = [],
  settings,
  auditLogs = [],
  userRole,
  onRefresh,
}) {
  const [sub, setSub] = useState(section === "media" ? "media" : "alerts"); // 'alerts' | 'users' | 'audit'
  const [form, setForm] = useState(settings);
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ email: "", password: "", fullName: "", role: "editor" });
  const [selfCreds, setSelfCreds] = useState({ email: "", password: "" });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const uploadRef = useRef(null);

  useEffect(() => {
    setSub(section === "media" ? "media" : "alerts");
  }, [section]);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const loadUsers = async () => {
    try {
      const list = await fetchAdminProfiles();
      setUsers(list);
      return;
    } catch {
      // Fallback to Edge Function if direct RLS query fails
    }
    try {
      const res = await invokeAdminUsers("GET");
      setUsers(res.users || []);
    } catch (err) {
      setError(err.message || "Unable to load team members.");
      setUsers([]);
    }
  };

  useEffect(() => {
    if (sub === "users") loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sub]);

  const cardCls = darkMode ? "border-white/10 bg-[#141414] text-white" : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist";
  const inputCls = darkMode
    ? "border-white/15 bg-[#0A0A0A] text-white placeholder-white/35 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";

  const handleUpload = async (file) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      await uploadMediaFile(file, file.name);
      await onRefresh();
      setNotice("Media uploaded to Supabase Storage.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await saveSiteSettings(form);
      await onRefresh();
      setNotice("Alert & integration settings saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await invokeAdminUsers("POST", { action: "create_user", ...newUser });
      if (Array.isArray(res?.users)) {
        setUsers(res.users);
      } else {
        await loadUsers();
      }
      setNewUser({ email: "", password: "", fullName: "", role: "editor" });
      setNotice("Team account created & saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateSelf = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await invokeAdminUsers("POST", { action: "update_self", ...selfCreds });
      setSelfCreds({ email: "", password: "" });
      setNotice("Account credentials updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const isMediaOnly = section === "media";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            {isMediaOnly ? "Media Library" : "Settings & Team"}
          </h2>
          <p className={`text-xs ${mutedCls}`}>
            {isMediaOnly
              ? "Upload, copy URLs, and manage your Supabase Storage images."
              : "Alerts, webhooks, team roles, audit logs, and full JSON backups."}
          </p>
        </div>
        {!isMediaOnly && (
          <button
            type="button"
            onClick={() => exportFullBackup().then(() => setNotice("Full JSON backup downloaded."))}
            className="inline-flex h-9 w-fit items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-bold uppercase tracking-wider text-ink hover:bg-accentDark hover:text-white"
          >
            <DatabaseBackup size={14} /> Export JSON Backup
          </button>
        )}
      </div>

      {!isMediaOnly && (
        <div className={`flex flex-wrap gap-1.5 rounded-2xl border p-1.5 ${cardCls}`}>
          {[
            ["alerts", "Alerts & Integrations", Bell],
            ["users", "Team & Roles", Users],
            ["audit", "Audit Logs", Shield],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSub(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                sub === id ? "bg-accent text-ink" : mutedCls
              }`}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      )}

      {notice && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-500">{notice}</p>}
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-500">{error}</p>}

      {sub === "media" && (
        <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Supabase Storage Media Library</h3>
            <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0])} />
            <button
              type="button"
              disabled={busy}
              onClick={() => uploadRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-ink"
            >
              <Upload size={13} /> Upload Image
            </button>
          </div>
          {media.length === 0 ? (
            <p className={`text-xs ${mutedCls}`}>No media files uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {media.map((item) => (
                <div key={item.storage_path || item.id} className={`overflow-hidden rounded-2xl border border-inherit ${softBg}`}>
                  <div className="aspect-[16/10] bg-ink">
                    <img src={item.public_url} alt={item.alt_text || item.file_name} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-[11px] font-semibold">{item.file_name}</p>
                    <div className="mt-2 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(item.public_url);
                          setNotice("Image URL copied.");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-inherit px-2 py-1 text-[10px] font-semibold"
                      >
                        <Copy size={10} /> Copy URL
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete ${item.file_name}?`)) return;
                          await deleteMediaItem(item);
                          await onRefresh();
                        }}
                        className="grid h-6 w-6 place-items-center rounded-lg border border-red-500/30 text-red-500"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {sub === "alerts" && (
        <form onSubmit={handleSaveSettings} className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Alerts, Auto-Reply &amp; WhatsApp Settings</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold">Admin Alert Email</label>
              <input
                type="email"
                value={form.adminAlertEmail || ""}
                onChange={(e) => setForm((p) => ({ ...p, adminAlertEmail: e.target.value }))}
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">WhatsApp URL</label>
              <input
                type="url"
                value={form.whatsappUrl || ""}
                onChange={(e) => setForm((p) => ({ ...p, whatsappUrl: e.target.value }))}
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold">Webhook URL (Zapier / Make / Slack)</label>
              <input
                type="url"
                value={form.webhookUrl || ""}
                onChange={(e) => setForm((p) => ({ ...p, webhookUrl: e.target.value }))}
                placeholder="https://hooks.zapier.com/..."
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-semibold">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.adminAlertEnabled)}
                onChange={(e) => setForm((p) => ({ ...p, adminAlertEnabled: e.target.checked }))}
                className="accent-accent"
              />
              Instant Admin Email Alerts (Resend)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.autoReplyEnabled)}
                onChange={(e) => setForm((p) => ({ ...p, autoReplyEnabled: e.target.checked }))}
                className="accent-accent"
              />
              Auto-Reply Email to Leads (Resend)
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink"
          >
            <Save size={14} /> Save Settings
          </button>
        </form>
      )}

      {sub === "users" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
            <h3 className="text-sm font-semibold">Update My Credentials</h3>
            <form onSubmit={handleUpdateSelf} className="space-y-3">
              <input
                type="email"
                value={selfCreds.email}
                onChange={(e) => setSelfCreds((p) => ({ ...p, email: e.target.value }))}
                placeholder="New email (optional)"
                className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
              />
              <input
                type="password"
                value={selfCreds.password}
                onChange={(e) => setSelfCreds((p) => ({ ...p, password: e.target.value }))}
                placeholder="New password (min 8 chars)"
                className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
              />
              <button type="submit" disabled={busy} className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink">
                Update My Account
              </button>
            </form>
          </div>

          <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <UserPlus size={15} className="text-accent" /> Team Members ({userRole === "super_admin" ? "Super Admin" : "View Only"})
            </h3>
            {userRole === "super_admin" && (
              <form onSubmit={handleCreateUser} className="grid gap-2 sm:grid-cols-2">
                <input
                  value={newUser.fullName}
                  onChange={(e) => setNewUser((p) => ({ ...p, fullName: e.target.value }))}
                  placeholder="Full name"
                  className={`rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Email *"
                  className={`rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newUser.password}
                  onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Password (8+ chars) *"
                  className={`rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                  className={`rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                >
                  <option value="editor">Editor</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <button type="submit" disabled={busy} className="sm:col-span-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink">
                  Create Team Account
                </button>
              </form>
            )}
            <div className="space-y-2">
              {users.length === 0 ? (
                <p className={`text-xs ${mutedCls}`}>
                  No team profiles found in <code>admin_profiles</code> yet.
                </p>
              ) : (
                users.map((u) => (
                  <div key={u.user_id} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ${softBg}`}>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold">{u.full_name || u.email}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                            u.role === "super_admin"
                              ? "bg-accent/20 text-accent"
                              : "bg-sky-500/15 text-sky-500"
                          }`}
                        >
                          {u.role === "super_admin" ? "Super Admin" : "Editor"}
                        </span>
                      </div>
                      <p className={`truncate text-[10px] ${mutedCls}`}>
                        {u.email}
                        {u.created_at ? ` · Added ${new Date(u.created_at).toLocaleDateString()}` : ""}
                      </p>
                    </div>
                    {userRole === "super_admin" && (
                      <div className="flex items-center gap-2">
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            setError("");
                            try {
                              const res = await invokeAdminUsers("POST", { action: "update_role", userId: u.user_id, role: e.target.value });
                              if (Array.isArray(res?.users)) setUsers(res.users);
                              else await loadUsers();
                              setNotice(`Updated role for ${u.email}.`);
                            } catch (err) {
                              setError(err.message);
                            }
                          }}
                          className={`rounded-lg border px-2 py-1 text-[10px] font-semibold focus:outline-none ${inputCls}`}
                        >
                          <option value="editor">Editor</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete ${u.email}?`)) return;
                            setError("");
                            try {
                              const res = await invokeAdminUsers("POST", { action: "delete_user", userId: u.user_id });
                              if (Array.isArray(res?.users)) setUsers(res.users);
                              else await loadUsers();
                              setNotice(`Deleted ${u.email}.`);
                            } catch (err) {
                              setError(err.message);
                            }
                          }}
                          className="text-[11px] font-semibold text-red-500 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {sub === "audit" && (
        <div className={`rounded-2xl border p-5 ${cardCls}`}>
          {auditLogs.length === 0 ? (
            <p className={`text-xs ${mutedCls}`}>No audit events recorded yet.</p>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="space-y-2.5 md:hidden">
                {auditLogs.map((log) => (
                  <div key={log.id} className={`rounded-xl p-3 text-xs ${softBg}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-accent">{log.action}</span>
                      <span className={`text-[10px] ${mutedCls}`}>{new Date(log.created_at).toLocaleString()}</span>
                    </div>
                    <p className="mt-1">{log.actor_email || "System"} · {log.entity_type}</p>
                  </div>
                ))}
              </div>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead className={`border-b border-inherit text-[10px] uppercase tracking-wider ${mutedCls}`}>
                    <tr>
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 pr-3">Actor</th>
                      <th className="py-2 pr-3">Action</th>
                      <th className="py-2 pr-3">Entity</th>
                      <th className="py-2">ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className={`py-2.5 pr-3 whitespace-nowrap ${mutedCls}`}>{new Date(log.created_at).toLocaleString()}</td>
                        <td className="py-2.5 pr-3">{log.actor_email || "—"}</td>
                        <td className="py-2.5 pr-3 font-semibold text-accent">{log.action}</td>
                        <td className="py-2.5 pr-3">{log.entity_type}</td>
                        <td className={`py-2.5 font-mono text-[11px] ${mutedCls}`}>{log.entity_id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
