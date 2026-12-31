import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import SmartImage from "./SmartImage.jsx";
import { fetchSiteSettings } from "../lib/adminApi.js";

const EASE = [0.22, 1, 0.36, 1];

const PILLARS = [
  {
    tag: "01 · AI Automation",
    title: "Less repetitive work",
    desc: "Connected AI workflows that help teams spend less time on manual tasks.",
    image: "https://images.unsplash.com/photo-1555066931-bf19f8fd1085?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "02 · Collaboration",
    title: "One accountable team",
    desc: "Automation, marketing, and creative working together under one roof.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "03 · Digital Marketing",
    title: "Growth you can understand",
    desc: "Campaigns, content, and reporting aligned with your business goals.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "04 · Brand & Creative",
    title: "A consistent brand",
    desc: "Distinctive identities and creative assets for every channel.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "05 · Websites",
    title: "Pages built to convert",
    desc: "Fast, focused websites that turn campaign traffic into enquiries.",
    image: "https://images.unsplash.com/photo-1529465230221-a0d10e46fcbb?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "06 · AI & Automation",
    title: "Workflows that save hours",
    desc: "Practical AI pipelines that remove repetitive manual work.",
    image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=900&q=85",
  },
];

const N = PILLARS.length;

function wrapSigned(val, len) {
  let r = ((val % len) + len) % len;
  if (r > len / 2) r -= len;
  return r;
}

export default function StandOut() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: false, amount: 0.25 });
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const offsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const hoverLastXRef = useRef(null);
  const lastScrollYRef = useRef(typeof window !== "undefined" ? window.scrollY : 0);
  const rafRef = useRef(0);
  const stepXRef = useRef(typeof window !== "undefined" && window.innerWidth < 640 ? 225 : 282);
  const [dragging, setDragging] = useState(false);
  const [livePillars, setLivePillars] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (active && Array.isArray(s?.standOut) && s.standOut.length === 6) {
          setLivePillars(s.standOut);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const cards = livePillars || PILLARS;

  const scheduleRender = useRef(null);

  useEffect(() => {
    const render = () => {
      rafRef.current = 0;
      const diff = targetOffsetRef.current - offsetRef.current;
      if (Math.abs(diff) <= 0.0003) {
        offsetRef.current = targetOffsetRef.current;
      } else {
        offsetRef.current += diff * 0.12;
      }

      const stepX = stepXRef.current;

      for (let i = 0; i < N; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const d = wrapSigned(i - offsetRef.current, N);
        const absD = Math.abs(d);
        const x = d * stepX;
        const y = absD * absD * 12;
        const rot = d * 5.2;
        const scale = Math.max(0.8, 1 - absD * 0.05);
        const opacity = absD > 2.6 ? 0 : Math.max(0, 1 - Math.max(0, absD - 1.9) * 1.4);

        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(20 - Math.round(absD * 4));
      }

      if (Math.abs(targetOffsetRef.current - offsetRef.current) > 0.0003) {
        rafRef.current = requestAnimationFrame(render);
      }
    };

    const kick = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(render);
      }
    };
    scheduleRender.current = kick;

    const onScroll = () => {
      const sy = window.scrollY;
      const dy = sy - lastScrollYRef.current;
      lastScrollYRef.current = sy;
      if (!draggingRef.current) {
        targetOffsetRef.current += dy * 0.0028;
        kick();
      }
    };

    const onResize = () => {
      stepXRef.current = window.innerWidth < 640 ? 225 : 282;
      kick();
    };

    kick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  const onPointerDown = (e) => {
    draggingRef.current = true;
    setDragging(true);
    lastXRef.current = e.clientX;
    stageRef.current?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!draggingRef.current) {
      if (e.pointerType === "mouse") {
        if (hoverLastXRef.current !== null) {
          const dx = e.clientX - hoverLastXRef.current;
          targetOffsetRef.current += dx / 260;
          scheduleRender.current?.();
        }
        hoverLastXRef.current = e.clientX;
      }
      return;
    }
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    hoverLastXRef.current = e.clientX;
    // Opposite direction: moving/dragging left (dx < 0) moves cards right (+x)
    targetOffsetRef.current += dx / 220;
    scheduleRender.current?.();
  };

  const onPointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    stageRef.current?.releasePointerCapture?.(e.pointerId);
  };

  return (
    <section className="overflow-hidden border-t border-white/10 bg-ink py-24 text-white sm:py-32">
      <div ref={headerRef} className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-end">
          <h2 className="text-[clamp(2.8rem,8vw,6.5rem)] font-medium leading-[0.98] tracking-tighter">
            {["Why", "We", "Stand", "Out."].map((word, idx) => (
              <span key={word} className="mr-[0.22em] inline-block align-bottom pb-[0.04em] last:mr-0">
                <motion.span
                  initial={{ y: "110%", opacity: 0 }}
                  animate={headerInView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                  transition={{ duration: 0.6, delay: idx * 0.07, ease: EASE }}
                  className={`inline-block ${word === "Out." ? "text-accent" : ""}`}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h2>
          <motion.p
            initial={{ opacity: 0, x: 24 }}
            animate={headerInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
            transition={{ duration: 0.6, delay: 0.16, ease: EASE }}
            className="text-xl leading-relaxed text-white/75 sm:text-2xl"
          >
            We have delivered across many sectors, from{" "}
            <span className="relative inline-block text-white">
              AI automation
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={headerInView ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.55, delay: 0.36, ease: EASE }}
                className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-accent"
              />
            </span>{" "}
            to{" "}
            <span className="relative inline-block text-white">
              digital marketing
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={headerInView ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.55, delay: 0.48, ease: EASE }}
                className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-accent"
              />
            </span>
            , bringing practical technology and creative thinking to every brief. One accountable team means faster decisions, consistent messaging, and progress you can track.
          </motion.p>
        </div>
      </div>

      <div
        ref={stageRef}
        onMouseEnter={(e) => {
          hoverLastXRef.current = e.clientX;
        }}
        onMouseLeave={() => {
          hoverLastXRef.current = null;
          if (draggingRef.current) {
            draggingRef.current = false;
            setDragging(false);
          }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="Interactive capabilities roller — scroll or drag to rotate"
        className={`relative mt-16 flex h-[350px] w-full select-none items-start justify-center pt-4 touch-pan-y sm:h-[380px] ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {cards.map((p, i) => (
          <div
            key={`${p.tag}-${i}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className="group absolute top-4 w-[195px] will-change-transform sm:w-[225px]"
          >
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-neutral-900/95 shadow-[0_20px_50px_rgba(0,0,0,0.55)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-3 group-hover:border-accent/70 group-hover:shadow-[0_24px_60px_rgba(218,120,68,0.22)]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <SmartImage
                  src={p.image}
                  alt={p.title}
                  className="h-full w-full pointer-events-none"
                  imgClassName="pointer-events-none select-none brightness-[0.88] group-hover:scale-[1.08]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent"
                />
                <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-ink/75 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent backdrop-blur-sm">
                  {p.tag}
                </span>
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold leading-snug tracking-tight text-white">
                  {p.title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/60">
                  {p.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-col items-center gap-3 px-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">
          Scroll or drag cards
        </p>
        <Link
          to="/services"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink shadow-[0_12px_30px_rgba(218,120,68,0.3)] transition-all hover:bg-white active:scale-[0.98]"
        >
          Explore all services
          <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
