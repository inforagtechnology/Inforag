import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { PageTransition } from "../components/PageShell.jsx";
import { track404 } from "../lib/tracker.js";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Page Not Found | Inforag Technology";
    let robots = document.head.querySelector('meta[name="robots"]');
    const createdRobots = !robots;
    const prevRobots = robots?.getAttribute("content") || "";
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");

    track404(pathname);

    return () => {
      document.title = prevTitle;
      if (createdRobots) robots.remove();
      else if (prevRobots) robots.setAttribute("content", prevRobots);
    };
  }, [pathname]);

  return (
    <PageTransition>
      <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-ink px-5 py-32 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]"
        />
        <div className="relative max-w-xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Error 404</p>
          <h1 className="mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1.06] tracking-tighter">
            Page not <span className="text-accent">found.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/65">
            The URL <span className="font-mono text-white/90">{pathname}</span> does not exist or may have moved.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
            >
              <ArrowLeft size={15} aria-hidden="true" /> Back to Home
            </Link>
            <Link
              to="/services"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-accent hover:text-accent"
            >
              Explore Services <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link
              to="/blog"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-accent hover:text-accent"
            >
              Read Blog
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
