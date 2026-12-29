import { isSupabaseConfigured, supabase } from "./supabase.js";

const CACHE = new Map();
const DEFAULT_TTL_MS = 30_000;

export function clearAdminCache(prefix = "") {
  if (!prefix) {
    CACHE.clear();
    return;
  }
  for (const key of CACHE.keys()) {
    if (key.startsWith(prefix)) CACHE.delete(key);
  }
}

async function cachedFetch(key, fetcher, ttlMs = DEFAULT_TTL_MS) {
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value;
  const value = await fetcher();
  CACHE.set(key, { at: Date.now(), value });
  return value;
}

function reqClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured. Check your .env file.");
  }
  return supabase;
}

export function exportCsv(filename, rows) {
  if (!rows?.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ---------- Auth & Role Resolution ----------
export async function getAdminAccess(user) {
  const client = reqClient();
  if (!user) return { allowed: false, role: null, profile: null };

  try {
    const { data: profile } = await client
      .from("admin_profiles")
      .select("user_id, email, full_name, role")
      .eq("user_id", user.id)
      .maybeSingle();
    if (profile) return { allowed: true, role: profile.role || "editor", profile };
  } catch {
    // admin_profiles may not exist yet; fall back to legacy blog_admins RPC
  }

  const { data: isLegacyAdmin, error } = await client.rpc("is_blog_admin");
  if (error) throw error;
  if (isLegacyAdmin === true) {
    return {
      allowed: true,
      role: "super_admin",
      profile: { user_id: user.id, email: user.email || "", full_name: "", role: "super_admin" },
    };
  }
  return { allowed: false, role: null, profile: null };
}

export async function fetchAdminProfiles() {
  const client = reqClient();
  const { data, error } = await client
    .from("admin_profiles")
    .select("user_id, email, full_name, role, created_at, updated_at")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function invokeAdminUsers(method, body) {
  const client = reqClient();
  const { data: { session } } = await client.auth.getSession();
  const fnName = "admin-users";
  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${fnName}`;
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session?.access_token || ""}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `User management request failed (${res.status}). Deploy the admin-users Edge Function.`);
  return json;
}

// ---------- Audit Logs ----------
export async function logAudit(action, entityType = "", entityId = "", details = {}) {
  try {
    const client = reqClient();
    const { data: { user } } = await client.auth.getUser();
    await client.from("audit_logs").insert({
      actor_id: user?.id || null,
      actor_email: user?.email || "",
      action,
      entity_type: entityType,
      entity_id: String(entityId || ""),
      details,
    });
    clearAdminCache("audit");
  } catch {
    // non-fatal if table not migrated
  }
}

export async function fetchAuditLogs(limit = 100) {
  return cachedFetch("audit:list", async () => {
    const client = reqClient();
    const { data, error } = await client
      .from("audit_logs")
      .select("id, actor_email, action, entity_type, entity_id, details, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) return [];
    return data || [];
  });
}

// ---------- Blog CMS ----------
const EXTENDED_BLOG_FIELDS =
  "id, title, slug, excerpt, content, image_url, image_path, published, status, scheduled_at, published_at, created_at, updated_at, category, author, featured, cover_alt, keywords, faqs, schema_json, cta, meta_title, meta_description, canonical_url, reading_time_override";
const LEGACY_BLOG_FIELDS = "id, title, slug, excerpt, content, image_url, image_path, published, created_at";

export async function fetchAllAdminBlogs() {
  return cachedFetch("blogs:all", async () => {
    const client = reqClient();
    let { data, error } = await client.from("blog_posts").select(EXTENDED_BLOG_FIELDS).order("created_at", { ascending: false });
    if (error) {
      const legacy = await client.from("blog_posts").select(LEGACY_BLOG_FIELDS).order("created_at", { ascending: false });
      if (legacy.error) throw legacy.error;
      return (legacy.data || []).map((p) => ({
        ...p,
        status: p.published ? "published" : "draft",
        category: "ai-automation",
        author: "Inforag Editorial Team",
        featured: false,
        keywords: [],
        faqs: [],
        cta: {},
        schema_json: {},
      }));
    }
    return data || [];
  });
}

export async function uploadMediaFile(file, altText = "") {
  const client = reqClient();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `${crypto.randomUUID()}-${safeName}`;
  const { error: uploadError } = await client.storage
    .from("blog-images")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);
  const { data: pub } = client.storage.from("blog-images").getPublicUrl(path);
  const publicUrl = pub.publicUrl;

  try {
    const { data: { user } } = await client.auth.getUser();
    await client.from("media_library").insert({
      file_name: file.name,
      storage_path: path,
      public_url: publicUrl,
      mime_type: file.type || "image/jpeg",
      size_bytes: file.size || 0,
      alt_text: altText || "",
      uploaded_by: user?.id || null,
    });
    clearAdminCache("media");
  } catch {
    // non-fatal if media_library not created yet
  }

  return { publicUrl, storagePath: path };
}

export async function saveBlogPost(postInput, id = null) {
  const client = reqClient();
  const status = postInput.status || (postInput.published ? "published" : "draft");
  const published = status === "published";

  if (postInput.featured) {
    try {
      await client.from("blog_posts").update({ featured: false }).neq("id", id || "00000000-0000-0000-0000-000000000000");
    } catch {
      // ignore on legacy schema
    }
  }

  const extendedRow = {
    title: postInput.title,
    slug: postInput.slug,
    excerpt: postInput.excerpt || "",
    content: postInput.content || "",
    image_url: postInput.image_url,
    image_path: postInput.image_path || "",
    published,
    status,
    scheduled_at: status === "scheduled" && postInput.scheduled_at ? new Date(postInput.scheduled_at).toISOString() : null,
    published_at: published ? postInput.published_at || new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
    category: postInput.category || "ai-automation",
    author: postInput.author || "Inforag Editorial Team",
    featured: Boolean(postInput.featured),
    cover_alt: postInput.cover_alt || "",
    keywords: Array.isArray(postInput.keywords) ? postInput.keywords : [],
    faqs: Array.isArray(postInput.faqs) ? postInput.faqs : [],
    schema_json: postInput.schema_json || {},
    cta: postInput.cta || {},
    meta_title: postInput.meta_title || "",
    meta_description: postInput.meta_description || "",
    canonical_url: postInput.canonical_url || "",
    reading_time_override: postInput.reading_time_override || "",
  };

  let res = id
    ? await client.from("blog_posts").update(extendedRow).eq("id", id).select().single()
    : await client.from("blog_posts").insert(extendedRow).select().single();

  if (res.error && /column .* does not exist/i.test(res.error.message)) {
    const legacyRow = {
      title: extendedRow.title,
      slug: extendedRow.slug,
      excerpt: extendedRow.excerpt,
      content: extendedRow.content,
      image_url: extendedRow.image_url,
      image_path: extendedRow.image_path,
      published: extendedRow.published,
    };
    res = id
      ? await client.from("blog_posts").update(legacyRow).eq("id", id).select().single()
      : await client.from("blog_posts").insert(legacyRow).select().single();
  }

  if (res.error) throw new Error(res.error.message);
  clearAdminCache("blogs");
  await logAudit(id ? "blog.update" : "blog.create", "blog_post", res.data.id, { title: extendedRow.title, status });
  return res.data;
}

export async function deleteBlogPost(id, title = "") {
  const client = reqClient();
  const { error } = await client.from("blog_posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  clearAdminCache("blogs");
  await logAudit("blog.delete", "blog_post", id, { title });
}

// ---------- Leads CRM ----------
export async function submitPublicLead(lead) {
  const client = reqClient();
  const row = {
    name: String(lead.name || "").trim(),
    email: String(lead.email || "").trim(),
    phone: String(lead.phone || "").trim(),
    service: String(lead.service || "").trim(),
    budget: String(lead.budget || "").trim(),
    message: String(lead.message || lead.brief || "").trim(),
    source_page: String(lead.source_page || window.location.pathname).trim(),
    form_type: String(lead.form_type || "contact").trim(),
    status: "new",
    metadata: lead.metadata || {},
  };
  const { error } = await client.from("leads").insert(row);
  if (error) throw new Error(error.message);

  // Fire optional notify-lead edge function (non-blocking)
  try {
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
      body: JSON.stringify(row),
    }).catch(() => {});
  } catch {
    // ignore
  }
}

export async function fetchLeads() {
  return cachedFetch("leads:list", async () => {
    const client = reqClient();
    const { data, error } = await client.from("leads").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) return [];
    return data || [];
  });
}

export async function updateLead(id, patch) {
  const client = reqClient();
  const { error } = await client.from("leads").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
  clearAdminCache("leads");
  await logAudit("lead.update", "lead", id, patch);
}

export async function deleteLead(id) {
  const client = reqClient();
  const { error } = await client.from("leads").delete().eq("id", id);
  if (error) throw new Error(error.message);
  clearAdminCache("leads");
  await logAudit("lead.delete", "lead", id);
}

// ---------- Analytics & Crawlers ----------
export async function fetchAnalyticsData(rangeDays = 30) {
  return cachedFetch(`analytics:${rangeDays}`, async () => {
    const client = reqClient();
    let q = client.from("analytics_events").select("*").order("created_at", { ascending: false }).limit(2000);
    if (rangeDays > 0) {
      const since = new Date(Date.now() - rangeDays * 86400000).toISOString();
      q = q.gte("created_at", since);
    }
    const [{ data: events, error: evErr }, { data: crawlers }] = await Promise.all([
      q,
      client.from("crawler_hits").select("*").order("created_at", { ascending: false }).limit(500),
    ]);
    if (evErr) return { events: [], crawlers: [] };
    return { events: events || [], crawlers: crawlers || [] };
  });
}

// ---------- Site Settings & Pages ----------
export const DEFAULT_SETTINGS = {
  whatsappUrl: "https://wa.me/919165234695",
  adminAlertEmail: "info@inforag.com",
  autoReplyEnabled: false,
  adminAlertEnabled: false,
  webhookUrl: "",
  pageVisibility: {},
  chatbotFaqs: [],
  robotsTxt: "",
};

export async function fetchSiteSettings() {
  return cachedFetch(
    "settings:global",
    async () => {
      try {
        const client = reqClient();
        const { data, error } = await client.from("site_settings").select("settings").eq("id", "global").maybeSingle();
        if (error || !data?.settings) return { ...DEFAULT_SETTINGS };
        return { ...DEFAULT_SETTINGS, ...data.settings };
      } catch {
        return { ...DEFAULT_SETTINGS };
      }
    },
    60_000
  );
}

export async function saveSiteSettings(settings) {
  const client = reqClient();
  const { error } = await client.from("site_settings").upsert({
    id: "global",
    settings,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  clearAdminCache("settings");
  await logAudit("settings.update", "site_settings", "global");
}

export async function fetchSitePages() {
  return cachedFetch("pages:list", async () => {
    const client = reqClient();
    const { data, error } = await client.from("site_pages").select("*").order("title", { ascending: true });
    if (error) return [];
    return data || [];
  });
}

export async function saveSitePage(page, id = null) {
  const client = reqClient();
  const row = {
    slug: page.slug,
    title: page.title,
    is_custom: Boolean(page.is_custom),
    is_visible: page.is_visible !== false,
    content: page.content || {},
    meta_title: page.meta_title || "",
    meta_description: page.meta_description || "",
    canonical_url: page.canonical_url || "",
    updated_at: new Date().toISOString(),
  };
  const res = id
    ? await client.from("site_pages").update(row).eq("id", id).select().single()
    : await client.from("site_pages").insert(row).select().single();
  if (res.error) throw new Error(res.error.message);
  clearAdminCache("pages");
  await logAudit(id ? "page.update" : "page.create", "site_page", res.data.id, { slug: row.slug });
  return res.data;
}

export async function deleteSitePage(id) {
  const client = reqClient();
  const { error } = await client.from("site_pages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  clearAdminCache("pages");
  await logAudit("page.delete", "site_page", id);
}

// ---------- Media Library ----------
export async function fetchMediaLibrary() {
  return cachedFetch("media:list", async () => {
    const client = reqClient();
    const { data, error } = await client.from("media_library").select("*").order("created_at", { ascending: false }).limit(200);
    if (!error && data?.length) return data;

    // Fallback: list objects directly from blog-images bucket
    const { data: objects, error: listErr } = await client.storage.from("blog-images").list("", { limit: 100 });
    if (listErr) return [];
    return (objects || [])
      .filter((o) => o.name && !o.name.endsWith("/"))
      .map((o) => {
        const { data: pub } = client.storage.from("blog-images").getPublicUrl(o.name);
        return {
          id: o.id || o.name,
          file_name: o.name,
          storage_path: o.name,
          public_url: pub.publicUrl,
          mime_type: o.metadata?.mimetype || "image/*",
          size_bytes: o.metadata?.size || 0,
          alt_text: "",
          created_at: o.created_at || new Date().toISOString(),
        };
      });
  });
}

export async function deleteMediaItem(item) {
  const client = reqClient();
  if (item.storage_path) {
    await client.storage.from("blog-images").remove([item.storage_path]);
  }
  try {
    if (item.id) await client.from("media_library").delete().eq("id", item.id);
  } catch {
    // ignore
  }
  clearAdminCache("media");
  await logAudit("media.delete", "media", item.storage_path || item.file_name);
}

// ---------- Full JSON Backup ----------
export async function exportFullBackup() {
  const [blogs, leads, pages, settings, media, audit] = await Promise.all([
    fetchAllAdminBlogs(),
    fetchLeads(),
    fetchSitePages(),
    fetchSiteSettings(),
    fetchMediaLibrary(),
    fetchAuditLogs(500),
  ]);
  const payload = {
    exportedAt: new Date().toISOString(),
    version: "1.0",
    blogs,
    leads,
    pages,
    settings,
    media,
    audit,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inforag-backup-${new Date().toISOString().split("T")[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  await logAudit("backup.export", "system", "full_json");
}
