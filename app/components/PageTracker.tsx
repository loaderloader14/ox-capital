"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/app/lib/supabase";

// Counts page views. No cookies, no names, no IP addresses: just the page,
// a random id for this browser visit, and which site the visitor came from.
export default function PageTracker() {
  const path = usePathname();

  useEffect(() => {
    if (!path || path.startsWith("/admin")) return;
    if (/bot|crawl|spider|headless|preview|lighthouse/i.test(navigator.userAgent)) return;
    try {
      let visit = sessionStorage.getItem("ox_visit");
      let referrer: string | null = null;
      if (!visit) {
        visit = Math.random().toString(36).slice(2) + Date.now().toString(36);
        sessionStorage.setItem("ox_visit", visit);
        if (document.referrer) {
          const host = new URL(document.referrer).host;
          if (host && host !== window.location.host) referrer = host.slice(0, 100);
        }
      }
      supabase.from("page_views").insert({ path: path.slice(0, 190), visit, referrer }).then(() => {});
    } catch {
      /* counting must never break the page */
    }
  }, [path]);

  return null;
}
