"use client";

import { useT } from "./LanguageProvider";

/** Company facts as a two-column profile table. */
export function Company() {
  const t = useT();
  const co = t.company;

  return (
    <section className="section company" id="company">
      <div className="wrap">
        <header className="section-head section-head--center reveal">
          <p className="section-kicker">{co.kicker}</p>
          <h2>{co.title}</h2>
        </header>

        <dl className="fact-grid reveal">
          {co.rows.map((row, i) => (
            <div className="fact" key={i}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
