import { useEffect, useRef, useState } from "react";

/* Words fade from light to dark as the paragraph scrolls into view. */
export default function RevealText({ text, className = "", dark = false }) {
  const ref = useRef(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const on = () => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const vh = window.innerHeight;
      const next = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.55 + r.height * 0.4)));
      setP((prev) => (Math.abs(prev - next) < 0.005 ? prev : next));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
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
