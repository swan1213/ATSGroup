"use client";

import { useT } from "./LanguageProvider";

/** The three-part offer: we bring / you bring / we share. */
const ICONS = [
  // engineering
  <path key="a" d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15" />,
  // network
  <g key="b">
    <circle cx="12" cy="6" r="2.5" />
    <circle cx="5" cy="18" r="2.5" />
    <circle cx="19" cy="18" r="2.5" />
    <path d="M10.6 8.1l-4.2 7.8M13.4 8.1l4.2 7.8M7.5 18h9" />
  </g>,
  // shared profit
  <g key="c">
    <path d="M3 20h18" />
    <path d="M6 16v-4M10 16V9M14 16v-6M18 16V5" />
  </g>,
];

export function Deal() {
  const t = useT();
  const d = t.deal;

  return (
    <section className="section deal" id="offer">
      <div className="wrap">
        <header className="section-head section-head--center reveal">
          <p className="section-kicker">{d.kicker}</p>
          <h2>{d.title}</h2>
          <p className="section-sub">{d.sub}</p>
        </header>

        <div className="deal-grid">
          {d.items.map((item, i) => (
            <article className="deal-card reveal" key={item.title}>
              <div className="deal-top">
                <span className="deal-icon" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    {ICONS[i]}
                  </svg>
                </span>
                <span className="deal-step" aria-hidden="true">0{i + 1}</span>
              </div>
              <div className="deal-body">
                <p className="deal-role">{item.role}</p>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
