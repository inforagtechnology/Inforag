import { useEffect, useRef, useState } from "react";

/* Words fade from light to dark as the paragraph scrolls into view. */
export default function RevealText({ text, className = "", dark = false }) {
  const ref = useRef(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const vh = window.innerHeight;
      if (r.top > vh + 40 && r.bottom > vh + 40) return;
      if (r.bottom < -40 && r.top < -40) return;
      const next = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.55 + r.height * 0.4)));
      setP((prev) => (Math.abs(prev - next) < 0.008 ? prev : next));
    };

    const on = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const words = text.split(" ");
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => {
        const t = Math.min(1, Math.max(0, p * words.length * 1.15 - i));
        return (
          <span
            key={i}
            aria-hidden="true"
            style={{ opacity: 0.18 + 0.82 * t }}
            className={dark ? "text-white" : "text-ink"}
          >
            {w}{" "}
          </span>
        );
      })}
    </p>
  );
}
