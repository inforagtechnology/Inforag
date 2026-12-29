import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Content-Type": "application/json",
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!supabaseUrl || !serviceKey || !anonKey) {
    return reply(500, { error: "Supabase service credentials are not configured." });
  }

  const authHeader = req.headers.get("Authorization") || "";
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const adminClient = createClient(supabaseUrl, serviceKey);

  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData?.user) return reply(401, { error: "Unauthorized." });
  const caller = userData.user;

  const { data: isSuper } = await userClient.rpc("is_super_admin");
  const { data: isMember } = await userClient.rpc("is_admin_member");
  if (!isMember) return reply(403, { error: "Admin access required." });

  if (req.method === "GET") {
    const { data, error } = await adminClient
      .from("admin_profiles")
      .select("user_id, email, full_name, role, created_at, updated_at")
      .order("created_at", { ascending: true });
    if (error) return reply(500, { error: error.message });
    return reply(200, { users: data || [] });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "Invalid JSON payload." });
  }

  const action = String(body.action || "");

  if (action === "update_self") {
    const updates: Record<string, string> = {};
    if (typeof body.email === "string" && body.email.trim()) updates.email = body.email.trim();
    if (typeof body.password === "string" && body.password.length >= 8) updates.password = body.password;
    if (!Object.keys(updates).length) return reply(400, { error: "Provide a new email or password (min 8 chars)." });

    const { error } = await adminClient.auth.admin.updateUserById(caller.id, updates);
    if (error) return reply(400, { error: error.message });

    if (updates.email) {
      await adminClient.from("admin_profiles").update({ email: updates.email, updated_at: new Date().toISOString() }).eq("user_id", caller.id);
    }
    return reply(200, { ok: true });
  }

  if (!isSuper) return reply(403, { error: "Super Admin permission required." });

  if (action === "create_user") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.fullName || "").trim();
    const role = body.role === "super_admin" ? "super_admin" : "editor";
    if (!email || password.length < 8) return reply(400, { error: "Valid email and password (min 8 chars) required." });

    let targetUserId = "";
    const { data: created, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (created?.user) {
      targetUserId = created.user.id;
    } else if (error && /already been registered|already exists/i.test(error.message)) {
      // User exists in auth.users (e.g. removed from admin_profiles earlier or created in Dashboard) -> relink cleanly
      const { data: listData, error: listErr } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
      if (listErr) return reply(400, { error: listErr.message });
      const existing = (listData?.users || []).find((u) => (u.email || "").toLowerCase() === email);
      if (!existing) return reply(400, { error: error.message });
      targetUserId = existing.id;
      await adminClient.auth.admin.updateUserById(existing.id, {
        password,
        email_confirm: true,
        user_metadata: { ...(existing.user_metadata || {}), full_name: fullName || existing.user_metadata?.full_name || "" },
      });
    } else {
      return reply(400, { error: error?.message || "Failed to create user." });
    }

    const { error: profileErr } = await adminClient.from("admin_profiles").upsert(
      {
        user_id: targetUserId,
        email,
        full_name: fullName,
        role,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (profileErr) {
      return reply(500, { error: `Auth user ready, but saving to admin_profiles failed: ${profileErr.message}` });
    }

    const { error: legacyErr } = await adminClient.from("blog_admins").upsert(
      { user_id: targetUserId },
      { onConflict: "user_id" }
    );
    if (legacyErr) {
      console.error("blog_admins upsert warning:", legacyErr.message);
    }

    const { data: usersList, error: fetchErr } = await adminClient
      .from("admin_profiles")
      .select("user_id, email, full_name, role, created_at, updated_at")
      .order("created_at", { ascending: true });
    if (fetchErr) {
      return reply(500, { error: `Saved user, but failed to reload team list: ${fetchErr.message}` });
    }

    return reply(201, {
      user: { user_id: targetUserId, email, full_name: fullName, role },
      users: usersList || [],
    });
  }

  if (action === "update_role") {
    const userId = String(body.userId || "");
    const role = body.role === "super_admin" ? "super_admin" : "editor";
    if (!userId) return reply(400, { error: "userId required." });
    const { error } = await adminClient
      .from("admin_profiles")
      .update({ role, updated_at: new Date().toISOString() })
      .eq("user_id", userId);
    if (error) return reply(400, { error: error.message });
    const { data: usersList } = await adminClient
      .from("admin_profiles")
      .select("user_id, email, full_name, role, created_at, updated_at")
      .order("created_at", { ascending: true });
    return reply(200, { ok: true, users: usersList || [] });
  }

  if (action === "delete_user") {
    const userId = String(body.userId || "");
    if (!userId) return reply(400, { error: "userId required." });
    if (userId === caller.id) return reply(400, { error: "You cannot delete your own active account." });
    await adminClient.from("admin_profiles").delete().eq("user_id", userId);
    await adminClient.from("blog_admins").delete().eq("user_id", userId);
    const { error } = await adminClient.auth.admin.deleteUser(userId);
    if (error) return reply(400, { error: error.message });
    const { data: usersList } = await adminClient
      .from("admin_profiles")
      .select("user_id, email, full_name, role, created_at, updated_at")
      .order("created_at", { ascending: true });
    return reply(200, { ok: true, users: usersList || [] });
  }

  return reply(400, { error: "Unknown action." });
});
