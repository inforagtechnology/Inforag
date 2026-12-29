import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const BOT_PATTERNS = [
  ["Googlebot", /googlebot|adsbot-google|mediapartners-google/i],
  ["Bingbot", /bingbot|msnbot|adidxbot/i],
  ["WhatsApp", /whatsapp/i],
  ["Meta/Facebook", /facebookexternalhit|facebot|meta-externalagent|instagram/i],
  ["Slack", /slackbot|slack-imgproxy/i],
  ["Vercel", /vercel|edge-functions/i],
  ["HeadlessChrome", /headlesschrome|puppeteer|playwright|phantomjs|selenium/i],
  ["Crawler", /bot|crawl|spider|slurp|duckduckbot|baiduspider|yandex|ahrefs|semrush|mj12bot|twitterbot|linkedinbot|telegrambot|discordbot|applebot/i],
] as const;

function detectBot(ua: string, screenResolution: string, isWebdriver: boolean) {
  if (isWebdriver) return "WebDriver";
  for (const [name, re] of BOT_PATTERNS) {
    if (re.test(ua)) return name;
  }
  if (/linux/i.test(ua) && screenResolution === "800x600") {
    return "Headless Linux 800x600";
  }
  return "";
}

async function hashIp(ip: string) {
  if (!ip) return "";
  const data = new TextEncoder().encode(`inforag:${ip}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function resolveGeo(ip: string, req: Request) {
  const edgeCountry = req.headers.get("cf-ipcountry") || req.headers.get("x-vercel-ip-country") || "";
  const edgeCity = req.headers.get("x-vercel-ip-city") || "";
  const edgeRegion = req.headers.get("x-vercel-ip-country-region") || "";
  const edgeLat = Number(req.headers.get("x-vercel-ip-latitude") || "");
  const edgeLng = Number(req.headers.get("x-vercel-ip-longitude") || "");

  if (edgeCountry) {
    return {
      country: edgeCountry,
      country_code: edgeCountry.slice(0, 2).toUpperCase(),
      city: decodeURIComponent(edgeCity || ""),
      region: edgeRegion,
      lat: Number.isFinite(edgeLat) ? edgeLat : null,
      lng: Number.isFinite(edgeLng) ? edgeLng : null,
      isp: "",
    };
  }

  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    return { country: "Local", country_code: "LC", city: "Localhost", region: "", lat: null, lng: null, isp: "Local Network" };
  }

  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`);
    if (res.ok) {
      const g = await res.json();
      if (g && g.success !== false) {
        return {
          country: g.country || "",
          country_code: g.country_code || "",
          city: g.city || "",
          region: g.region || "",
          lat: typeof g.latitude === "number" ? g.latitude : null,
          lng: typeof g.longitude === "number" ? g.longitude : null,
          isp: g.connection?.isp || g.connection?.org || "",
        };
      }
    }
  } catch {
    // fallback below
  }

  try {
    const res = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,countryCode,regionName,city,lat,lon,isp`);
    if (res.ok) {
      const g = await res.json();
      if (g?.status === "success") {
        return {
          country: g.country || "",
          country_code: g.countryCode || "",
          city: g.city || "",
          region: g.regionName || "",
          lat: typeof g.lat === "number" ? g.lat : null,
          lng: typeof g.lon === "number" ? g.lon : null,
          isp: g.isp || "",
        };
      }
    }
  } catch {
    // ignore
  }

  return { country: "", country_code: "", city: "", region: "", lat: null, lng: null, isp: "" };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
  const client = createClient(supabaseUrl, serviceKey);

  let payload: Record<string, unknown> = {};
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: corsHeaders });
  }

  const ua = req.headers.get("user-agent") || "";
  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "").split(",")[0].trim();
  const screenResolution = String(payload.screenResolution || "");
  const botName = detectBot(ua, screenResolution, payload.isWebdriver === true);
  const ipHash = await hashIp(ip);
  const geo = await resolveGeo(ip, req);
  const path = String(payload.path || "/").slice(0, 500);

  if (botName) {
    await client.from("crawler_hits").insert({
      path,
      user_agent: ua.slice(0, 400),
      bot_name: botName,
      ip_hash: ipHash,
      country: geo.country,
    });
    return new Response(JSON.stringify({ ok: true, filtered: true, bot: botName }), { status: 200, headers: corsHeaders });
  }

  await client.from("analytics_events").insert({
    session_id: String(payload.sessionId || "").slice(0, 120),
    visitor_id: String(payload.visitorId || "").slice(0, 120),
    path,
    page_title: String(payload.pageTitle || "").slice(0, 200),
    referrer: String(payload.referrer || "").slice(0, 500),
    utm_source: String(payload.utm_source || "").slice(0, 120),
    utm_medium: String(payload.utm_medium || "").slice(0, 120),
    utm_campaign: String(payload.utm_campaign || "").slice(0, 120),
    utm_term: String(payload.utm_term || "").slice(0, 120),
    utm_content: String(payload.utm_content || "").slice(0, 120),
    gclid: String(payload.gclid || "").slice(0, 200),
    fbclid: String(payload.fbclid || "").slice(0, 200),
    duration_ms: Math.max(0, Math.min(86400000, Number(payload.durationMs || 0))),
    scroll_depth_pct: Math.max(0, Math.min(100, Math.round(Number(payload.scrollDepthPct || 0)))),
    click_count: Math.max(0, Math.round(Number(payload.clickCount || 0))),
    last_clicked_cta: String(payload.lastClickedCta || "").slice(0, 200),
    page_load_ms: Math.max(0, Math.min(120000, Math.round(Number(payload.pageLoadMs || 0)))),
    device_type: String(payload.deviceType || "desktop").slice(0, 40),
    browser: String(payload.browser || "").slice(0, 80),
    os: String(payload.os || "").slice(0, 80),
    screen_resolution: screenResolution.slice(0, 40),
    viewport: String(payload.viewport || "").slice(0, 40),
    timezone: String(payload.timezone || "").slice(0, 80),
    language: String(payload.language || "").slice(0, 40),
    theme: String(payload.theme || "light").slice(0, 20),
    ip_hash: ipHash,
    country: geo.country,
    country_code: geo.country_code,
    region: geo.region,
    city: geo.city,
    lat: geo.lat,
    lng: geo.lng,
    isp: geo.isp,
    is_returning: payload.isReturning === true,
    is_bot: false,
    event_type: ["pageview", "ping", "cta", "chatbot", "404"].includes(String(payload.eventType)) ? String(payload.eventType) : "pageview",
  });

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: corsHeaders });
});
