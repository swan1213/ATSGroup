"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useT } from "./LanguageProvider";
import { CountUp } from "./CountUp";

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero: the pitch on the left, and on the right a panel that lays out the
 * partnership model (who brings what, and how the profit is shared).
 */
export function Hero() {
  const t = useT();
  const p = t.hero.panel;
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(el.querySelectorAll(".hero-anim"), { autoAlpha: 1 });
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(el);
      gsap.set(q(".hero-anim"), { autoAlpha: 1 });

      // .btn has a CSS transform transition that would smear GSAP's frames
      const noCssTransition = {
        onStart() {
          q(".hero-actions .btn").forEach((b) => b.classList.add("gsap-animating"));
        },
        onComplete() {
          q(".hero-actions .btn").forEach((b) => b.classList.remove("gsap-animating"));
        },
      };

      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(q(".eyebrow"), { y: 20, autoAlpha: 0, duration: 0.8 })
        .from(q(".hero-title .line-inner"), { yPercent: 110, duration: 1.1, stagger: 0.12 }, "-=0.5")
        .from(q(".lede"), { y: 24, autoAlpha: 0, duration: 0.9 }, "-=0.8")
        .from(q(".hero-actions .btn"), { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1, ...noCssTransition }, "-=0.7")
        .from(q(".hero-stats > div"), { y: 20, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, "-=0.6")
        .from(q(".hero-panel"), { y: 24, autoAlpha: 0, duration: 1.1, ease: "power3.out" }, 0.25);

      // gentle parallax as the hero scrolls away
      gsap.to(q(".hero-copy"), {
        yPercent: -8,
        autoAlpha: 0.4,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="hero" ref={root}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-anim">
            <span className="tick" />
            {t.hero.eyebrow}
          </p>

          <h1 className="hero-title hero-anim">
            <span className="line">
              <span className="line-inner">{t.hero.l1}</span>
            </span>
            <span className="line">
              <span className="line-inner text-gold">{t.hero.l2}</span>
            </span>
          </h1>

          <p className="lede hero-anim">{t.hero.lede}</p>

          <div className="hero-actions hero-anim">
            <a className="btn btn-primary" href="#apply">
              {t.hero.cta}
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M3 8h9M8 4l4 4-4 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a className="btn btn-ghost" href="#how">
              {t.hero.secondary}
            </a>
          </div>

          <dl className="hero-stats hero-anim">
            {t.hero.stats.map((s, i) => (
              <div key={i}>
                <dt>
                  <CountUp value={s.dt} />
                </dt>
                <dd>{s.dd}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="hero-panel hero-anim" aria-label={p.title}>
          <p className="hero-panel-title">{p.title}</p>
          <div className="hero-panel-sides">
            {[p.us, p.you].map((side, i) => (
              <div className={i ? "hp-side hp-side--you" : "hp-side"} key={side.name}>
                <p className="hp-name">{side.name}</p>
                <p className="hp-place">{side.place}</p>
                <ul>
                  {side.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <span className="hp-link" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20">
                <path d="M4 7h12M12 3l4 4-4 4M16 13H4M8 9l-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          <p className="hp-result">{p.result}</p>
        </aside>
      </div>

      <a className="scroll-cue hero-anim" href="#offer" aria-label={t.hero.secondary}>
        <span className="scroll-cue-mouse" aria-hidden="true" />
      </a>
    </section>
  );
}
