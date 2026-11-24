"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Makes in-page anchors (#contact, #faq, …) land on the right section.
 *
 * The native jump is unreliable here: on a fresh load the browser scrolls to
 * the hash before web fonts swap in, the saved language is applied and GSAP
 * sets up (any pinned section adds a spacer), so the target moves after the
 * jump. Closing the mobile menu releases the body scroll lock, which resizes
 * the page and makes ScrollTrigger interrupt a smooth scroll mid-way. `#top`
 * points at the fixed header, which never scrolls. And old shared links
 * (#contact) no longer match a section id after the redesign.
 *
 * This component owns all of that: it scrolls to the target for direct loads,
 * same-page anchor clicks, back/forward and hashchange, then re-checks the
 * position whenever scrolling comes to rest and corrects it, until the page
 * has settled or the visitor scrolls themselves.
 */

const SETTLE_MS = 2500;

/**
 * Old anchors that are still shared/bookmarked → the section that replaced
 * them in the redesign (e.g. atsgroup.world/#contact → the apply form).
 */
const ALIASES: Record<string, string> = {
  contact: "apply",
  team: "about",
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Document Y to scroll to for `hash`, or null when there is no such target. */
function targetTop(hash: string): number | null {
  if (!hash || hash === "#" || hash === "#top") return 0;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
  let el = document.getElementById(id) ?? document.getElementById(ALIASES[id] ?? "");
  if (!el) return null;
  // A pinned section is position:fixed while pinned; measure its spacer.
  const parent = el.parentElement;
  if (parent?.classList.contains("pin-spacer")) el = parent;
  const offset =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
}

function scrollToHash(hash: string, behavior: ScrollBehavior): boolean {
  const top = targetTop(hash);
  if (top === null) return false;
  window.scrollTo({ top, behavior });
  return true;
}

export function HashScroll() {
  useEffect(() => {
    // The hash we are trying to reach. A watcher re-checks the position each
    // time scrolling comes to rest and corrects it if the layout moved, or a
    // ScrollTrigger refresh/resize interrupted the scroll, until `deadline`.
    let pending: string | null = null;
    let deadline = 0;
    let raf = 0;
    let lastY = -1;
    let still = 0;

    const cancel = () => {
      pending = null;
      cancelAnimationFrame(raf);
    };

    const watch = () => {
      if (pending === null) return;
      const y = window.scrollY;
      still = Math.abs(y - lastY) < 1 ? still + 1 : 0;
      lastY = y;
      if (still >= 8) {
        // scrolling has come to rest
        const top = targetTop(pending);
        const maxY = document.documentElement.scrollHeight - window.innerHeight;
        if (top !== null && Math.abs(Math.min(top, maxY) - y) > 2) {
          scrollToHash(pending, "instant");
          still = 0;
        } else if (performance.now() > deadline) {
          pending = null;
          return;
        }
      }
      raf = requestAnimationFrame(watch);
    };

    const goTo = (hash: string, behavior: ScrollBehavior, settleMs: number) => {
      cancelAnimationFrame(raf);
      if (!scrollToHash(hash, behavior)) return;
      pending = hash;
      deadline = performance.now() + settleMs;
      lastY = -1;
      still = 0;
      raf = requestAnimationFrame(watch);
    };

    const smooth = (): ScrollBehavior => (prefersReducedMotion() ? "instant" : "smooth");

    // The visitor taking over the scroll ends any correction.
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    window.addEventListener("pointerdown", cancel);

    // ---- Initial load with a hash ----------------------------------------
    const initial = window.location.hash;
    const onLoad = () => {
      if (pending === null) return;
      ScrollTrigger.refresh();
      deadline = performance.now() + SETTLE_MS;
    };
    if (initial && initial !== "#") {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      // keep correcting until shortly after the page (fonts, images,
      // scripts) has fully loaded
      goTo(initial, "instant", 10_000);
      document.fonts?.ready.then(() => {
        if (pending !== null) ScrollTrigger.refresh();
      });
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad, { once: true });
    }

    // ---- Same-page anchor clicks ----------------------------------------
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!a || a.classList.contains("skip-link")) return;
      const hash = a.getAttribute("href") ?? "";
      if (targetTop(hash) === null) return;
      e.preventDefault();
      const url =
        hash === "#top" || hash === "#"
          ? window.location.pathname + window.location.search
          : hash;
      if (hash !== window.location.hash) history.pushState(null, "", url);
      // Let React close the mobile menu (and release the body scroll lock)
      // before scrolling.
      requestAnimationFrame(() => goTo(hash, smooth(), SETTLE_MS));
    };
    document.addEventListener("click", onClick);

    // ---- Back/forward and manual hash edits ------------------------------
    const onNav = () => goTo(window.location.hash, smooth(), SETTLE_MS);
    window.addEventListener("popstate", onNav);
    window.addEventListener("hashchange", onNav);

    return () => {
      cancel();
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("load", onLoad);
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onNav);
      window.removeEventListener("hashchange", onNav);
    };
  }, []);

  return null;
}
