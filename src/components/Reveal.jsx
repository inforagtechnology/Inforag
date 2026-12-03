import { motion } from "framer-motion";

const REVEAL_EASE = [0.22, 1, 0.36, 1];
const REVEAL_VIEWPORT = { once: false, amount: "some" };

/**
 * GPU-composited scroll-reveal wrapper (animates transform + opacity only).
 */
export function Reveal({ children, className = "", delay = 0, y = 30, as = "div" }) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.6, delay, ease: REVEAL_EASE }}
      className={className}
    >
      {children}
    </Component>
  );
}
