import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUpRight, Check, CheckCircle2, Clock, Copy, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { BUDGETS, COMPANY, SERVICES } from "../data.js";
import { submitPublicLead } from "../lib/adminApi.js";
import { trackCtaClick } from "../lib/tracker.js";
import { Reveal } from "./Reveal.jsx";

const EMPTY = { name: "", email: "", service: "", budget: "", brief: "" };
const QUERY_EMAIL = "sandeepmeena1136@gmail.com";
const WEB3FORMS_ACCESS_KEY = "f66ea28c-5183-4d2c-88c5-943fc8c4dc8e";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const inputCls =
  "w-full border-0 border-b bg-transparent px-0 py-3 text-base text-white placeholder-white/35 transition-colors focus:border-accent focus:outline-none focus:ring-0 sm:text-lg";

export default function Contact() {
  const location = useLocation();
  const [v, setV] = useState(EMPTY);
  const [err, setErr] = useState({});
  const [status, setStatus] = useState("idle");
  const [copied, setCopied] = useState(false);
  const [copiedQuery, setCopiedQuery] = useState(false);

  useEffect(() => {
    const preselected = location.state?.service;
    if (preselected) {
      setV((prev) => ({ ...prev, service: preselected }));
    }
  }, [location.state]);

  const set = (k) => (e) => {
    setV({ ...v, [k]: e.target.value });
    if (err[k]) setErr({ ...err, [k]: undefined });
  };

  const bd = (k) => (err[k] ? "border-red-400" : "border-white/20");

  const copyEmail = async (addr = COMPANY.email, isQuery = false) => {
    try {
      await navigator.clipboard.writeText(addr);
      if (isQuery) {
        setCopiedQuery(true);
        setTimeout(() => setCopiedQuery(false), 2000);
      } else {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard API unavailable
    }
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `New Website Inquiry from ${v.name || "Visitor"}${v.service ? ` — ${v.service}` : ""}`
    );
    const body = encodeURIComponent(
      `Name: ${v.name}\nEmail: ${v.email}\nService: ${v.service || "-"}\nBudget: ${v.budget || "-"}\n\nProject Brief:\n${v.brief}`
    );
    return `mailto:${QUERY_EMAIL}?subject=${subject}&body=${body}`;
  };

  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (v.name.trim().length < 2) x.name = "Please enter your name.";
    if (!EMAIL_RE.test(v.email.trim())) x.email = "Enter a valid email address.";
    if (!v.budget) x.budget = "Choose a budget range.";
    if (v.brief.trim().length < 20) x.brief = "Tell us a little more (at least 20 characters).";
    setErr(x);
    if (Object.keys(x).length) return document.getElementById(Object.keys(x)[0])?.focus();
    setStatus("sending");
    const payload = {
      name: v.name.trim(),
      email: v.email.trim(),
      service: v.service,
      budget: v.budget,
      message: v.brief.trim(),
      source_page: location.pathname,
      form_type: "contact",
    };

    const [supaRes, mailRes] = await Promise.allSettled([
      submitPublicLead(payload),
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `New Inquiry from ${payload.name}${payload.service ? ` — ${payload.service}` : ""}`,
          from_name: "Inforag Website Contact Form",
          replyto: payload.email,
          name: payload.name,
          email: payload.email,
          service: payload.service || "Not specified",
          budget: payload.budget || "Not specified",
          source_page: payload.source_page,
          message: payload.message,
        }),
      }).then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok || data?.success === false) {
          throw new Error(data?.message || "Web3Forms request failed");
        }
        return data;
      }),
    ]);

    if (supaRes.status === "fulfilled" || mailRes.status === "fulfilled") {
      trackCtaClick("Contact Form Submitted");
      setStatus("sent");
    } else {
      setErr({ brief: "Unable to send right now. Please try again or use Direct Query Email." });
      setStatus("idle");
    }
  };

  return (
    <section id="contact" className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.12fr] lg:items-start lg:gap-16">
        <Reveal>
          <h2 className="text-[clamp(2.4rem,5.5vw,4.75rem)] font-medium leading-[1.02] tracking-tighter">
            Let’s grow <span className="text-accent">together.</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-neutral-600 sm:text-lg">
            Share your goals, timeline, or rough idea. Our team replies within one business day with clear next steps.
          </p>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <div className="group flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-mist/60 p-4 transition-colors hover:border-ink/30 hover:bg-mist">
              <a href={`mailto:${COMPANY.email}`} className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-accent group-hover:text-ink">
                  <Mail size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500">Email us</span>
                  <span className="block truncate text-sm font-medium text-ink">{COMPANY.email}</span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => copyEmail(COMPANY.email, false)}
                aria-label="Copy email address"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-neutral-300 bg-white text-neutral-600 transition-colors hover:border-ink hover:text-ink"
              >
                {copied ? <Check size={14} className="text-accentDark" /> : <Copy size={14} />}
              </button>
            </div>

            <div className="group flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-mist/60 p-4 transition-colors hover:border-ink/30 hover:bg-mist sm:col-span-2">
              <a href={`mailto:${QUERY_EMAIL}`} className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-accent group-hover:text-ink">
                  <Mail size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Direct Query Email
                  </span>
                  <span className="block truncate text-sm font-medium text-ink">{QUERY_EMAIL}</span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => copyEmail(QUERY_EMAIL, true)}
                aria-label="Copy direct query email address"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-neutral-300 bg-white text-neutral-600 transition-colors hover:border-ink hover:text-ink"
              >
                {copiedQuery ? <Check size={14} className="text-accentDark" /> : <Copy size={14} />}
              </button>
            </div>

            <a
              href={COMPANY.phoneHref}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-mist/60 p-4 transition-colors hover:border-ink/30 hover:bg-mist"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-accent group-hover:text-ink">
                  <Phone size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500">Call us</span>
                  <span className="block truncate text-sm font-medium text-ink">{COMPANY.phone}</span>
                </span>
              </span>
              <ArrowUpRight size={16} className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
            </a>
          </div>

          <div className="mt-12">
            <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500">Our Offices</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {COMPANY.offices.map((o) => (
                <div key={o.city} className="rounded-2xl border border-neutral-200 bg-paper p-5 transition-colors hover:border-neutral-300">
                  <p className="flex items-center gap-2 text-lg font-medium text-ink">
                    <MapPin size={16} className="shrink-0 text-accentDark" />
                    {o.city}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">{o.address}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500">
                    <Clock size={13} className="shrink-0" />
                    {o.hours}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink p-6 text-white shadow-2xl sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />

          {status === "sent" ? (
            <div className="relative py-16 text-center" role="status">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent/15 text-accent">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="mt-6 text-3xl font-medium tracking-tight">Thanks, {v.name.split(" ")[0]}.</h3>
              <p className="mx-auto mt-3 max-w-sm text-white/70">
                We have your brief and will email you at <span className="text-white">{v.email}</span> within one business day.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={buildMailtoHref()}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                >
                  <Mail size={14} /> Send via Email app
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setV(EMPTY);
                    setStatus("idle");
                  }}
                  className="rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white hover:text-ink"
                >
                  Send another inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="relative space-y-7">
              <div className="grid gap-7 sm:grid-cols-2">
                {[
                  ["name", "Full name", "text", "name", "John Doe"],
                  ["email", "Work email", "email", "email", "john@company.com"],
                ].map(([k, l, t, ac, ph]) => (
                  <div key={k}>
                    <label htmlFor={k} className="text-xs font-bold uppercase tracking-wider text-white/60">
                      {l}
                    </label>
                    <input
                      id={k}
                      type={t}
                      autoComplete={ac}
                      placeholder={ph}
                      value={v[k]}
                      onChange={set(k)}
                      aria-invalid={Boolean(err[k])}
                      aria-describedby={err[k] ? `${k}-e` : undefined}
                      className={`${inputCls} ${bd(k)}`}
                    />
                    {err[k] && (
                      <p id={`${k}-e`} className="mt-1.5 text-xs text-red-400">
                        {err[k]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <fieldset>
                <legend className="text-xs font-bold uppercase tracking-wider text-white/60">
                  Service interested in <span className="font-normal text-white/40">(optional)</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SERVICES.map((s) => (
                    <label key={s.title} className="cursor-pointer">
                      <input
                        type="radio"
                        name="service"
                        value={s.title}
                        checked={v.service === s.title}
                        onChange={set("service")}
                        className="peer sr-only"
                      />
                      <span className="inline-block rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-white/35 peer-checked:border-accent peer-checked:bg-accent peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        {s.title}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-bold uppercase tracking-wider text-white/60">Estimated budget</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {BUDGETS.map((b, i) => (
                    <label key={b} className="cursor-pointer">
                      <input
                        type="radio"
                        name="budget"
                        id={i === 0 ? "budget" : undefined}
                        value={b}
                        checked={v.budget === b}
                        onChange={set("budget")}
                        className="peer sr-only"
                      />
                      <span className="inline-block rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85 transition-colors hover:border-white/35 peer-checked:border-accent peer-checked:bg-accent peer-checked:font-medium peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        {b}
                      </span>
                    </label>
                  ))}
                </div>
                {err.budget && <p className="mt-2 text-xs text-red-400">{err.budget}</p>}
              </fieldset>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="brief" className="text-xs font-bold uppercase tracking-wider text-white/60">
                    Project brief
                  </label>
                  <span className="text-[11px] text-white/40">{v.brief.trim().length} / 20+ chars</span>
                </div>
                <textarea
                  id="brief"
                  rows={4}
                  placeholder="Tell us about your project, goals, and timeline..."
                  value={v.brief}
                  onChange={set("brief")}
                  aria-invalid={Boolean(err.brief)}
                  aria-describedby={err.brief ? "brief-e" : undefined}
                  className={`${inputCls} ${bd("brief")} resize-none`}
                />
                {err.brief && (
                  <p id="brief-e" className="mt-1.5 text-xs text-red-400">
                    {err.brief}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-accent px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.99] disabled:opacity-70 sm:w-auto"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send inquiry
                    <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
