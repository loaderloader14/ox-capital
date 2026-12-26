"use client";

import { useEffect, useState } from "react";
import { nextCalls } from "@/app/lib/schedule";

function countdown(ms: number): string {
  if (ms <= 0) return "starting now";
  const mins = Math.floor(ms / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return d + "d " + h + "h " + m + "m";
  if (h > 0) return h + "h " + m + "m";
  return m + "m";
}

export default function NextCalls({ zoomLink }: { zoomLink: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  if (now === null) return <p className="mt-3 text-sm text-[#b9a778]">Loading...</p>;
  const calls = nextCalls(now - 90 * 60000, 3).filter((c) => c > now - 90 * 60000).slice(0, 2);
  const first = calls[0];
  const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

  return (
    <div className="mt-3">
      {first && (
        <>
          <div className="text-xs uppercase tracking-[.2em] text-[#b9a778]">Next call</div>
          <div className="font-display gold-text mt-1 text-3xl font-semibold">{countdown(first - now)}</div>
          <ul className="mt-3 space-y-1 text-sm">
            {calls.map((c) => (
              <li key={c}>{fmt.format(new Date(c))}</li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-2 text-xs text-[#b9a778]">Every Wednesday and Friday at 8:30pm UK time. Shown in your own time zone.</p>
      {zoomLink ? (
        <a href={zoomLink} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-5 !min-h-[44px]">Join on Zoom</a>
      ) : (
        <p className="mt-4 inline-block rounded-full border border-[#d8b259]/50 px-4 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Zoom link coming soon</p>
      )}
    </div>
  );
}
