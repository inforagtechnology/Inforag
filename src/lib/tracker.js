import { isSupabaseConfigured, supabase } from "./supabase.js";

const VISITOR_KEY = "ir_visitor_id";
const SESSION_KEY = "ir_session_id";
const RETURN_KEY = "ir_has_visited";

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

function genId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getVisitorMeta() {
  if (typeof window === "undefined") return { visitorId: "", sessionId: "", isReturning: false };
  let visitorId = localStorage.getItem(VISITOR_KEY);
  let isReturning = Boolean(localStorage.getItem(RETURN_KEY));
  if (!visitorId) {
    visitorId = genId();
    localStorage.setItem(VISITOR_KEY, visitorId);
    isReturning = false;
  }
  localStorage.setItem(RETURN_KEY, "1");

  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = genId();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  return { visitorId, sessionId, isReturning };
}

function detectClientBot() {
  if (typeof navigator === "undefined") return "";
  if (navigator.webdriver) return "WebDriver";
  const ua = navigator.userAgent || "";
  for (const [name, re] of BOT_PATTERNS) {
    if (re.test(ua)) return name;
  }
  const screenRes = `${window.screen?.width || 0}x${window.screen?.height || 0}`;
  if (/linux/i.test(ua) && screenRes === "800x600") {
    return "Headless Linux 800x600";
  }
  return "";
}

function parseDevice() {
  const ua = navigator.userAgent || "";
  const w = window.innerWidth || 0;
  let deviceType = "desktop";
  if (/tablet|ipad/i.test(ua) || (w >= 640 && w < 1024 && /touch|mobile/i.test(ua))) deviceType = "tablet";
  else if (/mobi|android|iphone/i.test(ua) || w < 640) deviceType = "mobile";

  let browser = "Other";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = "Opera";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = "Safari";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";

  let os = "Other";
  if (/windows/i.test(ua)) os = "Windows";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/linux/i.test(ua)) os = "Linux";

  return { deviceType, browser, os };
}

function getPageLoadMs() {
  try {
    const nav = performance.getEntriesByType?.("navigation")?.[0];
    if (nav && nav.loadEventEnd > 0) return Math.round(nav.loadEventEnd - nav.startTime);
    if (nav && nav.domContentLoadedEventEnd > 0) return Math.round(nav.domContentLoadedEventEnd - nav.startTime);
  } catch {
    // ignore
  }
  return 0;
}

function getUtmParams() {
  try {
    const sp = new URLSearchParams(window.location.search);
    return {
      utm_source: sp.get("utm_source") || "",
      utm_medium: sp.get("utm_medium") || "",
      utm_campaign: sp.get("utm_campaign") || "",
      utm_term: sp.get("utm_term") || "",
      utm_content: sp.get("utm_content") || "",
      gclid: sp.get("gclid") || "",
      fbclid: sp.get("fbclid") || "",
    };
  } catch {
    return { utm_source: "", utm_medium: "", utm_campaign: "", utm_term: "", utm_content: "", gclid: "", fbclid: "" };
  }
}

function buildPayload(overrides = {}) {
  const { visitorId, sessionId, isReturning } = getVisitorMeta();
  const { deviceType, browser, os } = parseDevice();
  const isDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
  return {
    sessionId,
    visitorId,
    isReturning,
    isWebdriver: Boolean(navigator.webdriver),
    path: window.location.pathname,
    pageTitle: document.title || "",
    referrer: document.referrer || "",
    ...getUtmParams(),
    durationMs: 0,
    scrollDepthPct: 0,
    clickCount: 0,
    lastClickedCta: "",
    pageLoadMs: getPageLoadMs(),
    deviceType,
    browser,
    os,
    screenResolution: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    viewport: `${window.innerWidth || 0}x${window.innerHeight || 0}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    language: navigator.language || "",
    theme: document.documentElement.classList.contains("dark") || isDark ? "dark" : "light",
    eventType: "pageview",
    ...overrides,
  };
}

let useDirectSupabaseFallback = false;

async function sendToSupabaseDirect(payload, botName) {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    if (botName) {
      await supabase.from("crawler_hits").insert({
        path: payload.path,
        user_agent: (navigator.userAgent || "").slice(0, 400),
        bot_name: botName,
        country: "",
      });
      return;
    }
    await supabase.from("analytics_events").insert({
      session_id: payload.sessionId,
      visitor_id: payload.visitorId,
      path: payload.path,
      page_title: payload.pageTitle,
      referrer: payload.referrer,
      utm_source: payload.utm_source,
      utm_medium: payload.utm_medium,
      utm_campaign: payload.utm_campaign,
      utm_term: payload.utm_term,
      utm_content: payload.utm_content,
      gclid: payload.gclid,
      fbclid: payload.fbclid,
      duration_ms: Math.round(payload.durationMs || 0),
      scroll_depth_pct: Math.round(payload.scrollDepthPct || 0),
      click_count: Math.round(payload.clickCount || 0),
      last_clicked_cta: payload.lastClickedCta || "",
      page_load_ms: Math.round(payload.pageLoadMs || 0),
      device_type: payload.deviceType,
      browser: payload.browser,
      os: payload.os,
      screen_resolution: payload.screenResolution,
      viewport: payload.viewport,
      timezone: payload.timezone,
      language: payload.language,
      theme: payload.theme,
      is_returning: Boolean(payload.isReturning),
      is_bot: false,
      event_type: payload.eventType || "pageview",
    });
  } catch {
    // Table may not be migrated yet; fail silently without breaking UI
  }
}

export function sendTelemetry(overrides = {}, useBeacon = false) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;

  const botName = detectClientBot();
  const payload = buildPayload(overrides);

  // On localhost dev, /api/track isn't mounted unless running vercel dev -> send directly to Supabase
  const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  if (isLocal || useDirectSupabaseFallback) {
    sendToSupabaseDirect(payload, botName);
    return;
  }

  const body = JSON.stringify(payload);
  if (useBeacon && navigator.sendBeacon) {
    try {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) return;
    } catch {
      // fall through to fetch
    }
  }

  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: useBeacon,
  })
    .then((r) => {
      if (!r.ok) {
        useDirectSupabaseFallback = true;
        sendToSupabaseDirect(payload, botName);
      }
    })
    .catch(() => {
      useDirectSupabaseFallback = true;
      sendToSupabaseDirect(payload, botName);
    });
}

export function trackCtaClick(label) {
  if (!label) return;
  sendTelemetry({ eventType: "cta", clickCount: 1, lastClickedCta: String(label).slice(0, 180) });
}

export function trackChatbotClick(question) {
  if (!question) return;
  sendTelemetry({ eventType: "chatbot", clickCount: 1, lastClickedCta: `FAQ: ${String(question).slice(0, 160)}` });
}

export function track404(path) {
  sendTelemetry({ eventType: "404", path: path || window.location.pathname });
}
