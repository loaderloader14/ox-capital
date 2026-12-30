"use client";

import { useEffect, useState } from "react";
import { nextCalls } from "@/app/lib/schedule";
import { fixUrl } from "@/app/lib/fixUrl";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

function Box({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center rounded-xl border border-[#d8b259]/40 bg-black/50 px-1 py-3">
      <span className="text-3xl font-semibold leading-none text-[#f4de9c] sm:text-4xl" style={{ fontVariantNumeric: "lining-nums tabular-nums" }}>
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-2 text-[10px] uppercase tracking-[.2em] text-[#b9a778]">{label}</span>
    </div>
  );
}

export default function NextCalls({ zoomLink }: { zoomLink: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (now === null) return <p className="mt-3 text-sm text-[#b9a778]">Loading...</p>;
  const calls = nextCalls(now - 90 * 60000, 3).filter((c) => c > now - 90 * 60000).slice(0, 2);
  const first = calls[0];
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  const live = first !== undefined && first <= now;
  const p = first ? parts(first - now) : null;

  return (
    <div className="mt-3">
      {first && p && (
        <>
          <div className="text-xs uppercase tracking-[.2em] text-[#b9a778]">{live ? "Happening now" : "Next call in"}</div>
          {!live && (
            <div className="mt-3 flex gap-2 sm:gap-3" role="timer" aria-label="Time until the next call">
              <Box value={p.d} label="Days" />
              <Box value={p.h} label="Hours" />
              <Box value={p.m} label="Mins" />
              <Box value={p.s} label="Secs" />
            </div>
          )}
          <ul className="mt-4 space-y-1 text-sm">
            {calls.map((c) => (
              <li key={c}>{fmt.format(new Date(c))}</li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-2 text-xs text-[#b9a778]">Every Wednesday and Friday at 8:30pm UK time. Shown in your own time zone.</p>
      {zoomLink ? (
        <a href={fixUrl(zoomLink)} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-5 !min-h-[44px]">Join on Google Meet</a>
      ) : (
        <p className="mt-4 inline-block rounded-full border border-[#d8b259]/50 px-4 py-1 text-xs uppercase tracking-[.2em] text-[#d8b259]">Google Meet link coming soon</p>
      )}
    </div>
  );
}
