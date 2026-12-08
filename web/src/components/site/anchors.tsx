"use client";

import { useEffect } from "react";
import { reducedMotion } from "./motion";

// Scrolls same-page #links here instead of through the router, which renders the route again before it scrolls
// and does nothing when the hash is already in the URL.
export function Anchors() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        "a[href]"
      );
      if (
        !link?.hash ||
        link.target ||
        link.origin !== location.origin ||
        link.pathname !== location.pathname ||
        link.search !== location.search
      ) {
        return;
      }
      const target = document.getElementById(link.hash.slice(1));
      if (!target) {
        return;
      }
      // Also keeps next/link from navigating.
      event.preventDefault();
      // pushState goes through the router's history patch, so Back still works after leaving the page.
      if (link.hash !== location.hash) {
        history.pushState(null, "", link.hash);
      }
      target.scrollIntoView({
        behavior: reducedMotion() ? "instant" : "smooth",
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
