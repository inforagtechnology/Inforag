// import { useEffect, useRef, useState } from "react";
// import { ArrowDown, ArrowUpRight, ShieldCheck } from "lucide-react";
// import { AnimatePresence, motion, useInView } from "framer-motion";
// import { Link } from "react-router-dom";

// const EASE = [0.22, 1, 0.36, 1];

// const SLIDES = [
//   {
//     lead: "We Build",
//     top: "Digital Products",
//     bottom: "Grow Businesses",
//     tag: "Product Engineering",
//     caption: "Custom web & SaaS platforms built for speed and scale.",
//     image: "https://images.pexels.com/photos/37880001/pexels-photo-37880001.jpeg?auto=compress&cs=tinysrgb&w=1400",
//   },
//   {
//     lead: "We Scale",
//     top: "Web Platforms",
//     bottom: "Convert Faster",
//     tag: "Growth & Analytics",
//     caption: "SEO, paid media, and conversion funnels you can measure.",
//     image: "https://images.pexels.com/photos/3183153/pexels-photo-3183153.jpeg?auto=compress&cs=tinysrgb&w=1400",
//   },
//   {
//     lead: "We Design",
//     top: "Brand Identity",
//     bottom: "Stay Memorable",
//     tag: "Brand & Creative",
//     caption: "Distinctive identities and creative assets for every channel.",
//     image: "https://images.pexels.com/photos/326512/pexels-photo-326512.jpeg?auto=compress&cs=tinysrgb&w=1400",
//   },
//   {
//     lead: "We Ship",
//     top: "AI Solutions",
//     bottom: "Drive Revenue",
//     tag: "AI & Automation",
//     caption: "Practical automation workflows that save hours every week.",
//     image: "https://images.pexels.com/photos/16380906/pexels-photo-16380906.jpeg?auto=compress&cs=tinysrgb&w=1400",
//   },
// ];

// export default function Hero() {
//   const heroRef = useRef(null);
//   const inView = useInView(heroRef, { once: false, amount: 0.15 });
//   const [idx, setIdx] = useState(0);

//   useEffect(() => {
//     SLIDES.forEach((s) => {
//       const img = new Image();
//       img.src = s.image;
//     });
//   }, []);

//   useEffect(() => {
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
//     const id = setInterval(() => {
//       setIdx((prev) => (prev + 1) % SLIDES.length);
//     }, 3500);
//     return () => clearInterval(id);
//   }, []);

//   const current = SLIDES[idx];

//   return (
//     <section ref={heroRef} id="top" className="relative flex min-h-[100dvh] items-center overflow-hidden bg-ink pt-24 text-white">
//       <div className="pointer-events-none absolute right-[-18%] top-1/2 aspect-square w-[min(90vw,820px)] -translate-y-1/2" aria-hidden="true">
//         {[100, 76, 52, 28].map((s) => (
//           <span
//             key={s}
//             className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20"
//             style={{ width: `${s}%`, height: `${s}%` }}
//           />
//         ))}
//         <motion.span
//           animate={{ scale: [1, 1.08, 1], opacity: [0.22, 0.36, 0.22] }}
//           transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
//           className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-3xl will-change-transform"
//         />
//       </div>

//       <div className="relative mx-auto w-full max-w-[1400px] px-5 pb-14 pt-4 sm:px-8 sm:pb-16">
//         <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
//           <div>
//             <motion.p
//               initial={{ opacity: 0, y: 20 }}
//               animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
//               transition={{ duration: 0.6, ease: EASE }}
//               className="text-base text-white/60 sm:text-lg"
//             >
//               AI Automation &amp; Digital Marketing Agency in Indore
//             </motion.p>

//             <h1 className="mt-5 min-h-[4.4em] text-[clamp(2rem,4.3vw,4.25rem)] font-medium leading-[1.1] tracking-tighter sm:h-[2.28em] sm:min-h-0">
//               <span className="block sm:whitespace-nowrap">
//                 <span className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-[0.04em]">
//                   <AnimatePresence mode="wait">
//                     <motion.span
//                       key={current.lead}
//                       initial={{ y: "100%", opacity: 0 }}
//                       animate={{ y: "0%", opacity: 1 }}
//                       exit={{ y: "-100%", opacity: 0 }}
//                       transition={{ duration: 0.4, ease: EASE }}
//                       className="inline-block"
//                     >
//                       {current.lead}
//                     </motion.span>
//                   </AnimatePresence>
//                 </span>
//                 <span className="inline-block overflow-hidden align-bottom pb-[0.04em]">
//                   <AnimatePresence mode="wait">
//                     <motion.span
//                       key={current.top}
//                       initial={{ y: "100%", opacity: 0 }}
//                       animate={{ y: "0%", opacity: 1 }}
//                       exit={{ y: "-100%", opacity: 0 }}
//                       transition={{ duration: 0.45, delay: 0.04, ease: EASE }}
//                       className="inline-block"
//                     >
//                       {current.top}
//                     </motion.span>
//                   </AnimatePresence>
//                 </span>
//               </span>

//               <span className="mt-1 flex flex-wrap items-center sm:flex-nowrap sm:whitespace-nowrap">
//                 <motion.span
//                   initial={{ opacity: 0, scale: 0.75 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
//                   className="mr-[0.24em] inline-flex h-[.78em] w-[1.7em] translate-y-[.03em] shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06]"
//                   aria-hidden="true"
//                 >
//                   <motion.span
//                     animate={{ x: [-5, 5, -5] }}
//                     transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
//                     className="h-[.26em] w-[.26em] rounded-full bg-accent"
//                   />
//                 </motion.span>

//                 <span className="mr-[0.24em] inline-block">That</span>

//                 <span className="inline-block overflow-hidden align-bottom pb-[0.04em]">
//                   <AnimatePresence mode="wait">
//                     <motion.span
//                       key={current.bottom}
//                       initial={{ y: "100%", opacity: 0 }}
//                       animate={{ y: "0%", opacity: 1 }}
//                       exit={{ y: "-100%", opacity: 0 }}
//                       transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
//                       className="inline-block text-accent"
//                     >
//                       {current.bottom}
//                     </motion.span>
//                   </AnimatePresence>
//                 </span>
//               </span>
//             </h1>

//             <motion.div
//               initial={{ opacity: 0, y: 24 }}
//               animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
//               transition={{ duration: 0.6, delay: 0.16, ease: EASE }}
//               className="mt-9 flex flex-wrap items-center gap-4"
//             >
//               <Link
//                 to="/contact"
//                 className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.98]"
//               >
//                 Start a project
//                 <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
//               </Link>
//               <Link
//                 to="/works"
//                 className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
//               >
//                 View our work
//               </Link>
//             </motion.div>
//           </div>

//           <motion.div
//             initial={{ opacity: 0, y: 26, scale: 0.96 }}
//             animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 26, scale: 0.96 }}
//             transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
//             className="group relative hidden lg:block"
//           >
//             <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 shadow-[0_30px_70px_rgba(0,0,0,0.65)]">
//               <AnimatePresence mode="wait">
//                 <motion.img
//                   key={current.image}
//                   src={current.image}
//                   alt={current.tag}
//                   initial={{ opacity: 0, scale: 1.06 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   exit={{ opacity: 0, scale: 0.98 }}
//                   transition={{ duration: 0.55, ease: EASE }}
//                   className="h-full w-full object-cover object-center will-change-transform"
//                 />
//               </AnimatePresence>
//               <div
//                 aria-hidden="true"
//                 className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent"
//               />
//               <div className="absolute bottom-5 left-6 right-6">
//                 <AnimatePresence mode="wait">
//                   <motion.div
//                     key={current.tag}
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, y: -8 }}
//                     transition={{ duration: 0.35, ease: EASE }}
//                   >
//                     <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink/80 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-accent backdrop-blur-md">
//                       <span className="h-1.5 w-1.5 rounded-full bg-accent" />
//                       {current.tag}
//                     </span>
//                     <p className="mt-2.5 min-h-[2.75rem] text-sm font-medium leading-snug text-white/90">
//                       {current.caption}
//                     </p>
//                   </motion.div>
//                 </AnimatePresence>
//                 <div className="mt-3 flex items-center gap-1.5">
//                   {SLIDES.map((s, i) => (
//                     <button
//                       key={s.tag}
//                       type="button"
//                       aria-label={`Show slide ${i + 1}: ${s.tag}`}
//                       onClick={() => setIdx(i)}
//                       className={`h-1 rounded-full transition-all duration-300 ${
//                         i === idx ? "w-7 bg-accent" : "w-2.5 bg-white/25 hover:bg-white/50"
//                       }`}
//                     />
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         </div>

//         <motion.div
//           initial={{ opacity: 0, y: 24 }}
//           animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
//           transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
//           className="mt-14 flex flex-wrap items-center gap-4 border-t border-white/10 pt-8 sm:gap-5"
//         >
//           <div className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.06]">
//             <span className="text-3xl font-semibold tracking-tight text-accent sm:text-4xl">
//               10+
//             </span>
//             <span className="h-8 w-px bg-white/15" aria-hidden="true" />
//             <span className="text-xs leading-snug text-white/65 sm:text-sm">
//               <strong className="block font-medium text-white/90">Years of building</strong>
//               automation &amp; growth
//             </span>
//           </div>

//           <div className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.06]">
//             <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent transition-transform duration-300 group-hover:scale-110">
//               <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />
//             </span>
//             <div>
//               <div className="flex flex-wrap items-center gap-1.5">
//                 {["CMMI", "ISO", "MSME"].map((badge) => (
//                   <span
//                     key={badge}
//                     className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white/90 transition-colors group-hover:border-accent/35"
//                   >
//                     {badge}
//                   </span>
//                 ))}
//               </div>
//               <p className="mt-1.5 text-xs text-white/55">Recognized &amp; certified</p>
//             </div>
//           </div>
//           <a
//             href="#company"
//             aria-label="Scroll to company section"
//             className="group ml-auto inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] py-2 pl-4 pr-2 text-xs font-medium uppercase tracking-widest text-white/70 transition-all hover:border-accent/60 hover:bg-white/[0.08] hover:text-white"
//           >
//             <span>Scroll</span>
//             <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-accent transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
//               <motion.span
//                 animate={{ y: [0, 3, 0] }}
//                 transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
//                 className="inline-flex"
//               >
//                 <ArrowDown size={14} strokeWidth={2.2} aria-hidden="true" />
//               </motion.span>
//             </span>
//           </a>
//         </motion.div>
//       </div>
//     </section>
//   );
// }

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Bot, Code, Megaphone, ShieldCheck, Sparkles } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1];
const HIDDEN_CLIP = "inset(-12% 100% -12% 0%)"; // text wipe: hidden state
const SHOWN_CLIP = "inset(-12% -2% -12% 0%)"; // text wipe: shown state
const SLIDE_DURATION = 4500; // ms per slide
const GLOW = 560; // px, cursor glow size
const ORBIT_SECONDS = 48; // one full turn of the icon orbit

// One icon per slide (same order as SLIDES).
const ICONS = [Bot, Megaphone, Code, Sparkles];

const SLIDES = [
  {
    lead: "We Automate",
    top: "Everyday Workflows",
    bottom: "Free Up Your Team",
    tag: "AI & Automation",
    caption: "Practical AI and connected workflows that reduce repetitive tasks.",
    image: "https://images.pexels.com/photos/16380906/pexels-photo-16380906.jpeg?auto=compress&cs=tinysrgb&w=640",
  },
  {
    lead: "We Grow",
    top: "Digital Marketing",
    bottom: "Reach More People",
    tag: "Marketing & Growth",
    caption: "SEO, paid campaigns, and social content built around your goals.",
    image: "https://images.pexels.com/photos/3183153/pexels-photo-3183153.jpeg?auto=compress&cs=tinysrgb&w=640",
  },
  {
    lead: "We Optimize",
    top: "Websites & Landing Pages",
    bottom: "Turn Visits Into Leads",
    tag: "Conversion-Focused Websites",
    caption: "Clear, responsive websites that support your campaigns and customer journey.",
    image: "https://images.pexels.com/photos/37880001/pexels-photo-37880001.jpeg?auto=compress&cs=tinysrgb&w=640",
  },
  {
    lead: "We Create",
    top: "Content & Branding",
    bottom: "Stay Memorable",
    tag: "Brand & Creative",
    caption: "Consistent brand identities and creative assets for every channel.",
    image: "https://images.pexels.com/photos/326512/pexels-photo-326512.jpeg?auto=compress&cs=tinysrgb&w=640",
  },
];

/* ---------- Headline line: wipes in (top first) and out (bottom first) ---------- */
function WipeLine({ index, total, children }) {
  return (
    <motion.span
      initial={{ clipPath: HIDDEN_CLIP, opacity: 0, filter: "blur(6px)" }}
      animate={{
        clipPath: SHOWN_CLIP,
        opacity: 1,
        filter: "blur(0px)",
        transition: { duration: 0.75, delay: 0.1 + index * 0.14, ease: EASE },
      }}
      exit={{
        clipPath: HIDDEN_CLIP,
        opacity: 0,
        filter: "blur(4px)",
        transition: { duration: 0.45, delay: (total - 1 - index) * 0.08, ease: EASE },
      }}
      className="block whitespace-normal will-change-[clip-path] sm:whitespace-nowrap"
    >
      {children}
    </motion.span>
  );
}

/* Third line: accent gradient with a light sweep running through it */
function Shimmer({ children, still }) {
  return (
    <motion.span
      animate={still ? undefined : { backgroundPosition: ["0% 50%", "200% 50%"] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
      className="bg-gradient-to-r from-accent via-white to-accent bg-[length:200%_100%] bg-clip-text text-transparent"
    >
      {children}
    </motion.span>
  );
}

/* Inline image capsule that opens up inside the headline */
function ImagePill({ src }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: "1.95em", opacity: 1, transition: { duration: 0.7, delay: 0.55, ease: EASE } }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="relative ml-[0.26em] inline-block h-[0.78em] shrink-0 translate-y-[0.02em] overflow-hidden rounded-full border border-white/25 bg-white/10 shadow-[0_0_30px_rgba(0,200,255,0.25)]"
    >
      <motion.img
        src={src}
        alt=""
        initial={{ scale: 1.35 }}
        animate={{ scale: 1, transition: { duration: 1.6, delay: 0.55, ease: EASE } }}
        className="h-full w-full max-w-none object-cover"
      />
    </motion.span>
  );
}

/* One service icon travelling around the orbit. It counter-rotates so it always stays upright. */
function OrbitNode({ angle, Icon, label, active, onClick, still }) {
  return (
    <div className="absolute inset-0" style={{ transform: `rotate(${angle}deg)` }}>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="pointer-events-auto absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2"
      >
        <motion.span
          animate={still ? { rotate: -angle } : { rotate: [-angle, -angle - 360] }}
          transition={{ duration: ORBIT_SECONDS, repeat: Infinity, ease: "linear" }}
          className="block"
        >
          <span
            className={`grid h-11 w-11 place-items-center rounded-full border backdrop-blur-md transition-all duration-500 ${
              active
                ? "scale-125 border-accent bg-accent text-black shadow-[0_0_34px_rgba(0,200,255,0.6)]"
                : "border-white/15 bg-white/[0.04] text-white/60 hover:border-accent/60 hover:text-white"
            }`}
          >
            <Icon size={18} strokeWidth={2} aria-hidden="true" />
          </span>
        </motion.span>
      </button>
    </div>
  );
}

export default function Hero() {
  const heroRef = useRef(null);
  const inView = useInView(heroRef, { once: false, amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const [idx, setIdx] = useState(0);

  /* Pointer -> cursor glow (px) and parallax (-0.5..0.5) */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const glowX = useSpring(mx, { stiffness: 45, damping: 18, mass: 0.9 });
  const glowY = useSpring(my, { stiffness: 45, damping: 18, mass: 0.9 });
  const trailX = useSpring(mx, { stiffness: 18, damping: 20, mass: 1.2 });
  const trailY = useSpring(my, { stiffness: 18, damping: 20, mass: 1.2 });
  const sNx = useSpring(nx, { stiffness: 60, damping: 20 });
  const sNy = useSpring(ny, { stiffness: 60, damping: 20 });
  const ringX = useTransform(sNx, (v) => v * -26);
  const ringY = useTransform(sNy, (v) => v * -26);
  const portalX = useTransform(sNx, (v) => v * 44);
  const portalY = useTransform(sNy, (v) => v * 44);
  const numX = useTransform(sNx, (v) => v * 70);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    mx.set(el.offsetWidth * 0.3 - GLOW / 2);
    my.set(el.offsetHeight * 0.42 - GLOW / 2);
  }, [mx, my]);

  const handlePointerMove = (e) => {
    if (reduceMotion || e.pointerType === "touch" || !heroRef.current) return;
    const r = heroRef.current.getBoundingClientRect();
    mx.set(e.clientX - r.left - GLOW / 2);
    my.set(e.clientY - r.top - GLOW / 2);
    nx.set((e.clientX - r.left) / r.width - 0.5);
    ny.set((e.clientY - r.top) / r.height - 0.5);
  };

  useEffect(() => {
    SLIDES.forEach((s) => {
      const img = new Image();
      img.src = s.image;
    });
  }, []);

  useEffect(() => {
    if (reduceMotion || !inView) return;
    const id = setTimeout(() => setIdx((p) => (p + 1) % SLIDES.length), SLIDE_DURATION);
    return () => clearTimeout(id);
  }, [idx, inView, reduceMotion]);

  const current = SLIDES[idx];
  const lines = [current.lead, current.top, `That ${current.bottom}`];
  const pad = (n) => String(n + 1).padStart(2, "0");

  return (
    <section
      ref={heroRef}
      id="top"
      onPointerMove={handlePointerMove}
      className="relative flex min-h-[100dvh] items-center overflow-hidden bg-black pt-20 text-white sm:pt-24"
    >
      {/* ================= LEFT: grid + glows ================= */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            WebkitMaskImage: "radial-gradient(ellipse at 35% 45%, #000 15%, transparent 70%)",
            maskImage: "radial-gradient(ellipse at 35% 45%, #000 15%, transparent 70%)",
          }}
        />
        <motion.div
          animate={reduceMotion ? undefined : { x: [0, 90, -30, 0], y: [0, 30, -10, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 left-[10%] h-[420px] w-[420px] rounded-full bg-accent/30 blur-[120px] will-change-transform"
        />
        <motion.div
          animate={reduceMotion ? undefined : { x: [0, -60, 40, 0], y: [0, 40, 0, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-48 left-[34%] h-[460px] w-[460px] rounded-full bg-violet-600/35 blur-[130px] will-change-transform"
        />
        <motion.div
          style={{ x: trailX, y: trailY }}
          className="absolute left-0 top-0 h-[460px] w-[460px] rounded-full bg-violet-500/25 blur-[120px] will-change-transform"
        />
        <motion.div
          style={{ x: glowX, y: glowY, width: GLOW, height: GLOW }}
          className="absolute left-0 top-0 rounded-full bg-accent/35 blur-[110px] will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />
      </div>

      {/* ================= RIGHT: pure black panel (desktop) ================= */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] hidden w-[44%] lg:block" aria-hidden="true">
        {/* soft fade from the glowing left into black */}
        <div className="absolute inset-y-0 left-0 w-56 -translate-x-full bg-gradient-to-r from-transparent to-black" />
        <div className="absolute inset-0 bg-black" />
        {/* faint vertical lines */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 72px)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 10%, transparent 72%)",
            maskImage: "radial-gradient(ellipse at 50% 50%, #000 10%, transparent 72%)",
          }}
        />
        {/* small glow behind the portal so black never feels empty */}
        <div className="absolute left-1/2 top-1/2 h-[46%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[110px]" />
      </div>

      {/* big outlined slide number */}
      <motion.div
        style={{ x: numX }}
        className="pointer-events-none absolute right-8 top-28 z-[2] hidden select-none xl:block"
        aria-hidden="true"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.35, ease: EASE } }}
            exit={{ opacity: 0, y: -40, transition: { duration: 0.3 } }}
            className="flex items-end gap-2"
          >
            <span
              className="text-[clamp(5rem,9vw,9rem)] font-semibold leading-none tracking-tighter text-transparent"
              style={{ WebkitTextStroke: "1px rgba(255,255,255,0.22)" }}
            >
              {pad(idx)}
            </span>
            <span className="pb-3 text-sm font-medium tracking-widest text-white/30">/ {pad(SLIDES.length - 1)}</span>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* ================= RIGHT: orbit stage ================= */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-[44%] place-items-center pt-16 lg:grid">
        <motion.div
          style={{ x: ringX, y: ringY }}
          className="relative aspect-square w-[min(34vw,540px,62dvh)]"
        >
          {/* decorative rings */}
          <div className="absolute inset-0 rounded-full border border-accent/20" />
          <motion.div
            animate={reduceMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
            className="absolute inset-[13%] rounded-full border border-dashed border-white/15"
          >
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_14px_rgba(0,200,255,0.9)]" />
            <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-white/60" />
          </motion.div>
          <div className="absolute inset-[26%] rounded-full border border-white/10" />

          {/* icon orbit */}
          <motion.div
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: ORBIT_SECONDS, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0"
          >
            {ICONS.map((Icon, i) => (
              <OrbitNode
                key={SLIDES[i].tag}
                angle={i * 90}
                Icon={Icon}
                label={`Show ${SLIDES[i].tag}`}
                active={i === idx}
                still={reduceMotion}
                onClick={() => setIdx(i)}
              />
            ))}
          </motion.div>

          {/* centre portal: spinning gradient edge + circular image reveal */}
          <motion.div
            style={{ x: portalX, y: portalY }}
            className="absolute left-1/2 top-1/2 aspect-square w-[50%] -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative h-full w-full overflow-hidden rounded-full p-[2px] shadow-[0_0_80px_rgba(0,200,255,0.25)]">
              <motion.div
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                className="absolute inset-[-50%]"
                style={{
                  background: "conic-gradient(from 0deg, transparent 0 55%, rgba(0,200,255,0.9) 80%, transparent 100%)",
                }}
              />
              <div className="relative h-full w-full overflow-hidden rounded-full bg-black">
                <AnimatePresence>
                  <motion.img
                    key={current.image}
                    src={current.image}
                    alt={current.tag}
                    initial={{ clipPath: "circle(0% at 50% 50%)", scale: 1.3 }}
                    animate={{
                      clipPath: "circle(75% at 50% 50%)",
                      scale: 1,
                      transition: { duration: 0.9, delay: 0.25, ease: EASE },
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.7 } }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              </div>
            </div>
          </motion.div>

          {/* floating tag chip */}
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-2 left-[-6%]"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={current.tag}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0, transition: { duration: 0.45, delay: 0.5, ease: EASE } }}
                exit={{ opacity: 0, x: 12, transition: { duration: 0.2 } }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-white backdrop-blur-md"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                {current.tag}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 pb-10 pt-2 sm:px-8 sm:pb-16 sm:pt-4">
        <div className="max-w-[1100px] lg:max-w-[56%]">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="text-base text-accent sm:text-lg"
          >
            AI Automation &amp; Digital Marketing Agency in Indore
          </motion.p>

          <h1 className="mt-4 min-h-[4.5em] text-[clamp(2rem,4.4vw,4.4rem)] font-medium leading-[1.12] tracking-tighter sm:mt-5 sm:min-h-[3.4em]">
            <AnimatePresence mode="wait">
              <motion.span key={idx} className="block">
                {lines.map((text, i) => (
                  <WipeLine key={text} index={i} total={lines.length}>
                    {i === 2 ? <Shimmer still={reduceMotion}>{text}</Shimmer> : text}
                    {i === 1 && <ImagePill src={current.image} />}
                  </WipeLine>
                ))}
              </motion.span>
            </AnimatePresence>
          </h1>

          <div className="mt-6 min-h-[5.5rem] sm:mt-8">
            <AnimatePresence mode="wait">
              <motion.p
                key={current.tag}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.5, ease: EASE } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}
                className="max-w-xl text-sm font-medium leading-snug text-white/80 sm:text-base"
              >
                {current.caption}
              </motion.p>
            </AnimatePresence>

            {/* slide dots: the active one fills up as the timer runs */}
            <div className="mt-5 flex items-center gap-2">
              {SLIDES.map((s, i) => (
                <button
                  key={s.tag}
                  type="button"
                  aria-label={`Show slide ${i + 1}: ${s.tag}`}
                  onClick={() => setIdx(i)}
                  className={`relative h-1 overflow-hidden rounded-full bg-white/20 transition-all duration-300 ${
                    i === idx ? "w-12" : "w-2.5 hover:bg-white/45"
                  }`}
                >
                  {i === idx && (
                    <motion.span
                      key={idx}
                      initial={{ scaleX: reduceMotion ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: SLIDE_DURATION / 1000, ease: "linear" }}
                      className="absolute inset-0 origin-left bg-accent"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.6, delay: 0.16, ease: EASE }}
            className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4"
          >
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.98]"
            >
              Start a project
              <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
            </Link>
            <Link
              to="/works"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
            >
              View our work
            </Link>
          </motion.div>
        </div>

        {/* stats / badges row */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
          className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6 sm:mt-14 sm:gap-5 sm:pt-8"
        >
          <div className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.06]">
            <span className="text-3xl font-semibold tracking-tight text-accent sm:text-4xl">10+</span>
            <span className="h-8 w-px bg-white/15" aria-hidden="true" />
            <span className="text-xs leading-snug text-white/65 sm:text-sm">
              <strong className="block font-medium text-white/90">Years of helping</strong>
              businesses grow
            </span>
          </div>

          <div className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.06]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent transition-transform duration-300 group-hover:scale-110">
              <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                {["CMMI", "ISO", "MSME"].map((badge) => (
                  <span
                    key={badge}
                    className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white/90 transition-colors group-hover:border-accent/35"
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-white/55">Recognized &amp; certified</p>
            </div>
          </div>

          <a
            href="#company"
            aria-label="Scroll to company section"
            className="group ml-auto inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] py-2 pl-4 pr-2 text-xs font-medium uppercase tracking-widest text-white/70 transition-all hover:border-accent/60 hover:bg-white/[0.08] hover:text-white"
          >
            <span>Scroll</span>
            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-accent transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex"
              >
                <ArrowDown size={14} strokeWidth={2.2} aria-hidden="true" />
              </motion.span>
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}