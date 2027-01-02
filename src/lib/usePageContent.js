import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";

const PAGE_CACHE = new Map();
const TTL_MS = 60_000;

export function clearPageContentCache() {
  PAGE_CACHE.clear();
}

export async function fetchCorePageOverride(slug) {
  const cached = PAGE_CACHE.get(slug);
  if (cached && Date.now() - cached.at < TTL_MS) return cached.data;
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("site_pages")
      .select("slug, title, content, meta_title, meta_description, is_visible")
      .eq("slug", slug)
      .maybeSingle();
    if (error) return null;
    PAGE_CACHE.set(slug, { at: Date.now(), data: data || null });
    return data || null;
  } catch {
    return null;
  }
}

export function usePageContent(routePath, defaults = {}) {
  const slug =
    routePath === "/"
      ? "core-home"
      : `core-${routePath.replace(/^\/+/, "").replace(/\//g, "-")}`;
  const [override, setOverride] = useState(null);

  useEffect(() => {
    let active = true;
    fetchCorePageOverride(slug).then((data) => {
      if (!active || !data) return;
      setOverride(data);
      if (data.meta_title) {
        document.title = data.meta_title;
        const ogT = document.querySelector('meta[property="og:title"]');
        if (ogT) ogT.setAttribute("content", data.meta_title);
        const twT = document.querySelector('meta[name="twitter:title"]');
        if (twT) twT.setAttribute("content", data.meta_title);
      }
      if (data.meta_description) {
        const tag = document.querySelector('meta[name="description"]');
        if (tag) tag.setAttribute("content", data.meta_description);
        const ogD = document.querySelector('meta[property="og:description"]');
        if (ogD) ogD.setAttribute("content", data.meta_description);
        const twD = document.querySelector('meta[name="twitter:description"]');
        if (twD) twD.setAttribute("content", data.meta_description);
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const c = override?.content || {};
  return {
    label: c.label || defaults.label,
    title: c.title || defaults.title,
    accent: c.accent !== undefined && c.accent !== "" ? c.accent : defaults.accent,
    subtitle: c.subtitle || defaults.subtitle,
    meta_title: override?.meta_title || defaults.meta_title,
    meta_description: override?.meta_description || defaults.meta_description,
    hasOverride: Boolean(override),
  };
}
