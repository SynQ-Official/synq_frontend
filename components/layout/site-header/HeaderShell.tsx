"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The one header height used by every header in the app (public, auth,
 * orientation and the patient top bar), so switching pages never shifts the chrome.
 */
export const HEADER_HEIGHT = "h-16 lg:h-[4.5rem]";

export function useScrolled(threshold = 12) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}

/**
 * Smart header: tucks away while the reader scrolls down, returns the moment they scroll up.
 * Always visible near the top, whenever `locked` (a menu is open) and while keyboard focus is inside it.
 */
function useHeaderHidden(enabled: boolean, locked: boolean) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - last;
        if (y < 160) setHidden(false);
        else if (delta > 10) setHidden(true);
        else if (delta < -10) setHidden(false);
        // Only move the reference once a real direction change was read, so slow drags still register.
        if (Math.abs(delta) > 10 || y < 160) last = y;
        frame = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return enabled && hidden && !locked;
}

type HeaderShellProps = {
  children: ReactNode;
  /** `fixed` floats over hero media; `sticky` reserves its own space; `static` stays in flow. */
  position?: "fixed" | "sticky" | "static";
  /**
   * `edge` — full-width, part of the page at the top; a hairline surface fades in on scroll (marketing).
   * `bar`  — floating pill surface (application chrome).
   * `sheet` — public pages: part of the page at the top; on scroll a white sheet with rounded shoulders comes down behind it.
   *            Its content never leaves the page's own edges. Tucks away while reading down, returns on the way up.
   * `bare` — same metrics, no surface.
   */
  surface?: "edge" | "bar" | "bare" | "sheet";
  /** Force the scrolled surface (e.g. while a menu is open). */
  solid?: boolean;
  className?: string;
  innerClassName?: string;
};

/**
 * The one container every SynQ header is built from.
 * Variants only change what goes inside and which surface it wears.
 */
export function HeaderShell({ children, position = "sticky", surface = "edge", solid = false, className, innerClassName }: HeaderShellProps) {
  const { direction } = useLanguage();
  const scrolled = useScrolled();
  const raised = scrolled || solid;
  const reduce = useReducedMotion();
  const [focusInside, setFocusInside] = useState(false);
  const hidden = useHeaderHidden(surface === "sheet", solid || focusInside);
  // Reduced motion: the header simply stays. The markup is the same either way, so hydration always matches.
  const tucked = hidden && !reduce;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  if (surface === "sheet") {
    return (
      <motion.header
        dir={direction}
        // Visible in the server HTML: the entrance is CSS (header-enter), so the header never waits for hydration.
        initial={false}
        animate={{ opacity: tucked ? 0 : 1, y: tucked ? "-130%" : "0%" }}
        transition={{ duration: tucked ? 0.35 : 0.5, ease: EASE_OUT }}
        onFocusCapture={() => setFocusInside(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusInside(false);
        }}
        className={cn(
          "header-enter pointer-events-none z-50 w-full pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-4",
          position === "fixed" && "fixed inset-x-0 top-0",
          position === "sticky" && "sticky top-0",
          position === "static" && "relative",
          className,
        )}
      >
        <span
          aria-hidden
          className={cn(
            "pointer-events-auto absolute inset-x-0 bottom-2 top-0 overflow-hidden rounded-b-[1.75rem] bg-white shadow-[0_20px_44px_-32px_rgb(17_76_97/0.5)] transition-[translate,opacity] duration-500 ease-out-soft motion-reduce:transition-none md:rounded-b-[2.25rem]",
            !raised && "pointer-events-none -translate-y-full opacity-0",
          )}
        >
          {/* The gold thread: how far down the page the reader is. */}
          <motion.span style={{ scaleX: reduce ? scrollYProgress : progress }} className="absolute inset-x-0 bottom-0 block h-0.5 origin-left bg-gold rtl:origin-right" />
        </span>
        <div
          className={cn(
            HEADER_HEIGHT,
            "page-container pointer-events-auto relative flex items-center gap-2 transition-[translate] duration-500 ease-out-soft motion-reduce:transition-none sm:gap-3",
            raised && "-translate-y-2.5 sm:-translate-y-3",
            innerClassName,
          )}
        >
          {children}
        </div>
      </motion.header>
    );
  }

  if (surface === "edge") {
    return (
      <motion.header
        dir={direction}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className={cn(
          "z-50 w-full pt-[env(safe-area-inset-top)]",
          position === "fixed" && "fixed inset-x-0 top-0",
          position === "sticky" && "sticky top-0",
          position === "static" && "relative",
          className,
        )}
      >
        {/* Surface fades in (opacity only) — no background snapping, no layout shift below. */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 border-b bg-white/88 backdrop-blur-xl transition-[opacity,border-color] duration-300 ease-out-soft",
            raised ? "border-line opacity-100" : "border-transparent opacity-0",
          )}
        />
        <div
          className={cn(
            "page-container relative flex items-center gap-3",
            HEADER_HEIGHT,
            innerClassName,
          )}
        >
          {children}
        </div>
      </motion.header>
    );
  }

  return (
    <motion.header
      dir={direction}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className={cn(
        "z-50 w-full px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-4 sm:pt-4",
        position === "fixed" && "fixed inset-x-0 top-0",
        position === "sticky" && "sticky top-0",
        position === "static" && "relative",
        className,
      )}
    >
      <div
        className={cn(
          HEADER_HEIGHT,
          "mx-auto flex w-full max-w-page items-center gap-2 rounded-full px-2.5 sm:gap-3 sm:px-3.5",
          surface === "bar" && "border backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300 ease-out-soft",
          surface === "bar" && (raised ? "border-line bg-white/92 shadow-raised" : "border-white/80 bg-white/78 shadow-card"),
          innerClassName,
        )}
      >
        {children}
      </div>
    </motion.header>
  );
}
