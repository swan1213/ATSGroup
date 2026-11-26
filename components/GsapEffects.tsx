"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "./LanguageProvider";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide GSAP + ScrollTrigger effects. Rendered once inside the
 * LanguageProvider. Components only add classes / data attributes; this
 * file owns the motion.
 *
 *  .reveal   short fade-and-rise when scrolled into view
 *
 * Everything is skipped under prefers-reduced-motion (content just shows).
 */

const REVEAL = ".reveal:not([data-gs])";

function setupReveals() {
  const els = gsap.utils.toArray<HTMLElement>(REVEAL);
  if (!els.length) return;

  ScrollTrigger.batch(els, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => {
      // A fast jump (nav link, scrollbar drag) fires every skipped element at
      // once: show the ones already scrolled past instantly and only animate
      // what is actually on screen, with a capped stagger.
      let i = 0;
      batch.forEach((el) => {
        // mark only once revealed, so a re-run (language switch) still picks
        // up anything that never scrolled into view
        (el as HTMLElement).dataset.gs = "1";
        if (el.getBoundingClientRect().bottom < 0) {
          gsap.set(el, { autoAlpha: 1 });
          return;
        }
        const delay = Math.min(i++, 4) * 0.1;
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            delay,
            // CSS transitions on transform would smear GSAP's per-frame updates
            onStart: () => el.classList.add("gsap-animating"),
            onComplete: () => el.classList.remove("gsap-animating"),
            // hand `transform` back to CSS (hover effects own it)
            clearProps: "transform",
          }
        );
      });
    },
  });
}

export function GsapEffects() {
  const { locale } = useLang();

  // Reveals run on mount and again after a language switch, because cards
  // keyed by their (translated) text remount as fresh, still-hidden nodes.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      gsap.set(REVEAL, { autoAlpha: 1 });
      return;
    }
    const ctx = gsap.context(setupReveals);
    // layout height changes with the language; re-measure triggers
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(id);
      ctx.kill(); // stop pending triggers without un-revealing shown content
    };
  }, [locale]);

  return null;
}
