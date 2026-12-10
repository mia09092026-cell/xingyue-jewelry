"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

function getLinkLabel(anchor: HTMLAnchorElement) {
  const label = anchor.getAttribute("aria-label") || anchor.textContent || "";
  return label.trim().replace(/\s+/g, " ").slice(0, 80);
}

export function AnalyticsEvents() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute("href") ?? "";
      const params = {
        page_path: window.location.pathname,
        link_text: getLinkLabel(anchor),
        link_location: anchor.getAttribute("data-analytics-location") || undefined,
      };

      if (href.includes("wa.me") || href.includes("whatsapp")) {
        trackEvent("whatsapp_click", params);
      } else if (href.startsWith("mailto:")) {
        trackEvent("email_click", params);
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
