"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/lib/site";

/**
 * Loads the Calendly inline widget once and themes it to match the site.
 * The script is appended on mount and reused across renders.
 */
export function Calendly() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = "calendly-widget-script";
    if (!document.getElementById(id)) {
      const s = document.createElement("script");
      s.id = id;
      s.src = "https://assets.calendly.com/assets/external/widget.js";
      s.async = true;
      document.body.appendChild(s);
    }
  }, []);

  const url =
    `${siteConfig.calendly}?hide_gdpr_banner=1` +
    "&background_color=0a1222&text_color=eef2f8&primary_color=d6a54e";

  return (
    <div
      ref={ref}
      className="calendly-inline-widget"
      data-url={url}
      style={{ minWidth: 280, height: 640 }}
    />
  );
}
