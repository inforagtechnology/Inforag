// Vercel Serverless Route: POST /api/track
// First-party telemetry with bot filtering + IP geolocation + Supabase storage.
import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

const BOT_PATTERNS = [
  ["Googlebot", /googlebot|adsbot-google|mediapartners-google/i],
  ["Bingbot", /bingbot|msnbot|adidxbot/i],
  ["WhatsApp", /whatsapp/i],
  ["Meta/Facebook", /facebookexternalhit|facebot|meta-externalagent|instagram/i],
  ["Slack", /slackbot|slack-imgproxy/i],
  ["Vercel", /vercel|edge-functions/i],
  ["HeadlessChrome", /headlesschrome|puppeteer|playwright|phantomjs|selenium/i],
  ["Crawler", /bot|crawl|spider|slurp|duckduckbot|baiduspider|yandex|ahrefs|semrush|twitterbot|linkedinbot|telegrambot|discordbot|applebot/i],
];

function detectBot(ua = "", screenResolution = "", isWebdriver = false) {
  if (isWebdriver) return "WebDriver";
  for (const [name, re] of BOT_PATTERNS) {
    if (re.test(ua)) return name;
  }
  if (/linux/i.test(ua) && screenResolution === "800x600") return "Headless Linux 800x600";
  return "";
}

async function resolveGeo(ip, headers) {
  const edgeCountry = headers["x-vercel-ip-country"] || headers["cf-ipcountry"] || "";
  if (edgeCountry) {
    return {
      country: edgeCountry,
      country_code: String(edgeCountry).slice(0, 2).toUpperCase(),
      city: decodeURIComponent(headers["x-vercel-ip-city"] || ""),
      region: headers["x-vercel-ip-country-region"] || "",
      lat: headers["x-vercel-ip-latitude"] ? Number(headers["x-vercel-ip-latitude"]) : null,
      lng: headers["x-vercel-ip-longitude"] ? Number(headers["x-vercel-ip-longitude"]) : null,
      isp: "",
    };
  }
  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    return { country: "Local", country_code: "LC", city: "Localhost", region: "", lat: null, lng: null, isp: "Local" };
  }
  try {
    const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`);
    if (r.ok) {
      const g = await r.json();
      if (g?.success !== false) {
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
    const r = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,countryCode,regionName,city,lat,lon,isp`);
    if (r.ok) {
      const g = await r.json();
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

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return res.status(500).json({ error: "Supabase not configured" });

  let payload = {};
  try {
    payload = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  } catch {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }
  const ua = req.headers["user-agent"] || "";
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
  const ipHash = ip ? crypto.createHash("sha256").update(`inforag:${ip}`).digest("hex").slice(0, 16) : "";
  const botName = detectBot(ua, String(payload.screenResolution || ""), payload.isWebdriver === true);
  const geo = await resolveGeo(ip, req.headers);
  const path = String(payload.path || "/").slice(0, 500);

  const client = createClient(supabaseUrl, supabaseKey);

  if (botName) {
    await client.from("crawler_hits").insert({ path, user_agent: ua.slice(0, 400), bot_name: botName, ip_hash: ipHash, country: geo.country });
    return res.status(200).json({ ok: true, filtered: true, bot: botName });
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
    screen_resolution: String(payload.screenResolution || "").slice(0, 40),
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

  return res.status(200).json({ ok: true });
}
