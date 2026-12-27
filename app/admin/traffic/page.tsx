"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type Day = { day: string; views: number; visits: number };
type Sec = { section: string; views: number; visits: number };
type Pg = { path: string; views: number; visits: number };
type Ref = { referrer: string; visits: number };
type Report = { views: number; visits: number; by_day: Day[]; by_section: Sec[]; by_page: Pg[]; referrers: Ref[] };

const NAMES: Record<string, string> = {
  "": "Home page", members: "Members Vault", partner: "Partner area (Ox Vault)", vault: "Ox Vault page", lessons: "Lessons",
  dashboard: "Dashboard", login: "Log in", signup: "Sign up", about: "About", contact: "Contact", markets: "Markets", social: "Social",
  privacy: "Privacy", terms: "Terms", "risk-warning": "Risk warning", "data-deletion": "Data deletion",
};
const nf = (n: number) => new Intl.NumberFormat("en-GB").format(n);

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-2 w-full rounded-full bg-[#d8b259]/10">
      <div className="h-2 rounded-full bg-gradient-to-r from-[#b9a778] to-[#f4de9c]" style={{ width: Math.max(2, (value / Math.max(max, 1)) * 100) + "%" }} />
    </div>
  );
}

function Report({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [days, setDays] = useState(30);
  const [rep, setRep] = useState<Report | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    setRep(null);
    setErr("");
    supabase.rpc("traffic_report", { p_days: days }).then(({ data, error }) => {
      if (error) setErr(error.message);
      else setRep(data as Report);
    });
  }, [isAdmin, days]);

  const series = useMemo(() => {
    const map = new Map((rep?.by_day || []).map((d) => [d.day, d]));
    const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" });
    const out: Day[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const key = fmt.format(new Date(Date.now() - i * 86400000));
      out.push(map.get(key) || { day: key, views: 0, visits: 0 });
    }
    return out;
  }, [rep, days]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  const pill = (on: boolean) => "rounded-full border px-3 py-1 text-xs " + (on ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4]");
  const tile = "rounded-xl border border-[#d8b259]/25 p-4";
  const lab = "text-xs uppercase tracking-[.16em] text-[#b9a778]";
  const maxDay = Math.max(...series.map((d) => d.views), 1);
  const maxSec = Math.max(...(rep?.by_section || []).map((s) => s.views), 1);
  const maxPage = Math.max(...(rep?.by_page || []).map((s) => s.views), 1);
  const dayLabel = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: website traffic</h1>
      <p className="mt-2 text-[#b9a778]">How many times people opened your website, and which sections they went to. Times are UK time. Counting starts from the day this was turned on.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setDays(1)} className={pill(days === 1)}>Today</button>
        <button type="button" onClick={() => setDays(7)} className={pill(days === 7)}>7 days</button>
        <button type="button" onClick={() => setDays(30)} className={pill(days === 30)}>30 days</button>
        <button type="button" onClick={() => setDays(90)} className={pill(days === 90)}>90 days</button>
      </div>

      {err && <p className="mt-6 text-red-300">Could not load: {err}</p>}
      {!err && !rep && <p className="mt-6 text-[#b9a778]">Loading...</p>}

      {rep && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            <div className={tile}><div className={lab}>Page views</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{nf(rep.views)}</div><div className="mt-1 text-xs text-[#b9a778]">Every page opened</div></div>
            <div className={tile}><div className={lab}>Visits</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{nf(rep.visits)}</div><div className="mt-1 text-xs text-[#b9a778]">One per person per browsing session</div></div>
            <div className={tile}><div className={lab}>Pages per visit</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{rep.visits ? (rep.views / rep.visits).toFixed(1) : "0"}</div></div>
          </div>

          {rep.views === 0 && <p className="mt-6 rounded-xl border border-[#d8b259]/25 p-5 text-sm text-[#b9a778]">No visits counted yet. Open your website in another browser, or ask a friend to, then refresh this page. Your own admin pages are not counted.</p>}

          {days > 1 && (
            <div className="card mt-6 p-5">
              <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Page views each day</h2>
              <div className="mt-4 flex h-32 items-end gap-[2px]" role="img" aria-label="Page views each day">
                {series.map((d) => (
                  <div key={d.day} className="group relative flex h-full flex-1 items-end" title={dayLabel(d.day) + ": " + d.views + " views, " + d.visits + " visits"}>
                    <div className="w-full rounded-t bg-gradient-to-t from-[#b9a778] to-[#f4de9c]" style={{ height: Math.max(d.views ? 4 : 1, (d.views / maxDay) * 100) + "%", opacity: d.views ? 1 : 0.25 }} />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs text-[#b9a778]"><span>{dayLabel(series[0].day)}</span><span>{dayLabel(series[series.length - 1].day)}</span></div>
            </div>
          )}

          <div className="card mt-6 p-5">
            <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Each section</h2>
            <div className="mt-3 divide-y divide-[#d8b259]/15">
              {rep.by_section.length === 0 && <p className="py-3 text-sm text-[#b9a778]">Nothing yet.</p>}
              {rep.by_section.map((s) => (
                <div key={s.section} className="py-3">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-[#f4de9c]">{NAMES[s.section] ?? "/" + s.section}</span>
                    <span className="text-[#ebdcb4]">{nf(s.visits)} {s.visits === 1 ? "visitor" : "visitors"} &middot; {nf(s.views)} views</span>
                  </div>
                  <div className="mt-2"><Bar value={s.views} max={maxSec} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card mt-6 p-5">
            <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Top pages</h2>
            <div className="mt-3 divide-y divide-[#d8b259]/15">
              {rep.by_page.map((p) => (
                <div key={p.path} className="py-3">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-[#f4de9c]">{p.path}</span>
                    <span className="shrink-0 text-[#ebdcb4]">{nf(p.visits)} visitors &middot; {nf(p.views)} views</span>
                  </div>
                  <div className="mt-2"><Bar value={p.views} max={maxPage} /></div>
                </div>
              ))}
            </div>
          </div>

          {rep.referrers.length > 0 && (
            <div className="card mt-6 p-5">
              <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Where visitors came from</h2>
              <ul className="mt-3 divide-y divide-[#d8b259]/15 text-sm">
                {rep.referrers.map((r) => (
                  <li key={r.referrer} className="flex justify-between py-2"><span className="text-[#f4de9c]">{r.referrer}</span><span className="text-[#ebdcb4]">{nf(r.visits)} {r.visits === 1 ? "visit" : "visits"}</span></li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-[#b9a778]">Visits with no site listed came straight to your address, or from an app that hides where they came from.</p>
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default function AdminTrafficPage() {
  return <Gate>{(s) => <Report userId={s.user.id} />}</Gate>;
}
