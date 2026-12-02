import { useState } from "react";
import { CheckCircle2, Loader2, Mail, Phone } from "lucide-react";
import { BUDGETS, COMPANY } from "../data.js";
import { Reveal } from "./Reveal.jsx";

const EMPTY = { name: "", email: "", budget: "", brief: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const input = "w-full border-0 border-b bg-transparent px-0 py-3 text-lg text-ink placeholder-neutral-400 focus:border-accent focus:outline-none focus:ring-0";

export default function Contact() {
  const [v, setV] = useState(EMPTY);
  const [err, setErr] = useState({});
  const [status, setStatus] = useState("idle");
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: undefined }); };
  const bd = (k) => (err[k] ? "border-red-600" : "border-neutral-300");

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
    // TODO: replace with your API call, e.g. await fetch("/api/inquiry", { method: "POST", body: JSON.stringify(v) })
    await new Promise((r) => setTimeout(r, 900));
    setStatus("sent");
  };

  return (
    <section id="contact" className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <h2 className="text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[1.02] tracking-tighter">Let’s build something together.</h2>
          <ul className="mt-10 space-y-4 text-lg">
            <li className="flex items-center gap-3"><Mail size={20} /><a className="underline-offset-4 hover:underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
            <li className="flex items-center gap-3"><Phone size={20} /><a className="underline-offset-4 hover:underline" href={COMPANY.phoneHref}>{COMPANY.phone}</a></li>
          </ul>
          <div className="mt-12 space-y-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-500">Locations</h3>
            {COMPANY.offices.map((o) => (
              <div key={o.city} className="border-t border-neutral-200 pt-4"><p className="text-xl font-medium">{o.city}</p><p className="mt-1 text-neutral-600">{o.address}</p><p className="mt-1 text-sm text-neutral-500">{o.hours}</p></div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="rounded-2xl bg-mist p-6 sm:p-10">
          {status === "sent" ? (
            <div className="py-12 text-center" role="status">
              <CheckCircle2 size={48} className="mx-auto" />
              <h3 className="mt-5 text-3xl font-medium tracking-tight">Thanks, {v.name.split(" ")[0]}.</h3>
              <p className="mx-auto mt-3 max-w-sm text-neutral-600">We have your brief and will email you at {v.email} within one business day.</p>
              <button type="button" onClick={() => { setV(EMPTY); setStatus("idle"); }} className="mt-8 rounded-full border border-ink px-6 py-3 text-sm font-bold uppercase tracking-wider hover:bg-ink hover:text-white">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-7">
              {[["name", "Full name", "text", "name"], ["email", "Work email", "email", "email"]].map(([k, l, t, ac]) => (
                <div key={k}>
                  <label htmlFor={k} className="text-sm text-neutral-500">{l}</label>
                  <input id={k} type={t} autoComplete={ac} value={v[k]} onChange={set(k)} aria-invalid={Boolean(err[k])} aria-describedby={err[k] ? `${k}-e` : undefined} className={`${input} ${bd(k)}`} />
                  {err[k] && <p id={`${k}-e`} className="mt-1 text-sm text-red-600">{err[k]}</p>}
                </div>
              ))}
              <fieldset>
                <legend className="text-sm text-neutral-500">Estimated budget</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {BUDGETS.map((b, i) => (
                    <label key={b} className="cursor-pointer">
                      <input type="radio" name="budget" id={i === 0 ? "budget" : undefined} value={b} checked={v.budget === b} onChange={set("budget")} className="peer sr-only" />
                      <span className="inline-block rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">{b}</span>
                    </label>
                  ))}
                </div>
                {err.budget && <p className="mt-2 text-sm text-red-600">{err.budget}</p>}
              </fieldset>
              <div>
                <label htmlFor="brief" className="text-sm text-neutral-500">Project brief</label>
                <textarea id="brief" rows={4} value={v.brief} onChange={set("brief")} aria-invalid={Boolean(err.brief)} aria-describedby={err.brief ? "brief-e" : undefined} className={`${input} ${bd("brief")} resize-none`} />
                {err.brief && <p id="brief-e" className="mt-1 text-sm text-red-600">{err.brief}</p>}
              </div>
              <button type="submit" disabled={status === "sending"} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-8 py-3 text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-70">
                {status === "sending" ? <><Loader2 size={16} className="animate-spin" />Sending…</> : "Send inquiry"}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
