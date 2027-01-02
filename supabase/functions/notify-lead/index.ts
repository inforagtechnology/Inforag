import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
  const resendKey = Deno.env.get("RESEND_API_KEY") || "";
  const fromEmail = Deno.env.get("LEADS_FROM_EMAIL") || Deno.env.get("CAREERS_FROM_EMAIL") || "";

  let lead: Record<string, string> = {};
  try {
    lead = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: corsHeaders });
  }

  const client = createClient(supabaseUrl, serviceKey);
  const { data: settingsRow } = await client.from("site_settings").select("settings").eq("id", "global").maybeSingle();
  const settings = (settingsRow?.settings || {}) as Record<string, unknown>;

  const webhookUrl = String(settings.webhookUrl || "").trim();
  if (webhookUrl && /^https?:\/\//i.test(webhookUrl)) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "lead.created", lead }),
      });
    } catch {
      // non-fatal webhook error
    }
  }

  const adminEmail = String(settings.adminAlertEmail || "info@inforag.com").trim();
  const recipients = Array.from(
    new Set([adminEmail, "sandeepmeena1136@gmail.com"].filter(Boolean))
  );
  const alertsAllowed = settings.adminAlertEnabled !== false;
  if (resendKey && fromEmail && alertsAllowed && recipients.length > 0) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: fromEmail,
          to: recipients,
          reply_to: lead.email,
          subject: `[New Lead] ${lead.name || "Website Inquiry"} (${lead.source_page || "/contact"})`,
          text: `Name: ${lead.name}\nEmail: ${lead.email}\nPhone: ${lead.phone || "-"}\nService: ${lead.service || "-"}\nBudget: ${lead.budget || "-"}\nSource: ${lead.source_page || "/contact"}\n\nMessage:\n${lead.message || ""}`,
        }),
      });
    } catch {
      // non-fatal email error
    }
  }

  if (resendKey && fromEmail && settings.autoReplyEnabled && lead.email) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: fromEmail,
          to: [lead.email],
          subject: "Thanks for reaching out to Inforag Technology",
          text: `Hi ${lead.name || "there"},\n\nThank you for contacting Inforag Technology. Our team has received your inquiry and will reply within one business day.\n\nBest regards,\nInforag Technology`,
        }),
      });
    } catch {
      // non-fatal auto-reply error
    }
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: corsHeaders });
});
