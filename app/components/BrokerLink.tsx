"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/app/lib/supabase";
import type { Partner } from "@/app/lib/usePartnerAccess";

type Row = { month: string; new_clients: number; funded_clients: number; lots: number; commission: number };
const num = (n: number, d = 0) => new Intl.NumberFormat("en-GB", { maximumFractionDigits: d }).format(n);
const monthName = (m: string) => new Date(m + "T00:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export default function BrokerLink({ partner, userId }: { partner: Partner | null; userId: string }) {
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [range, setRange] = useState<"month" | "year" | "all">("all");
  const tg = partner?.manager_telegram || "https://t.me/OX_CAPITAL_SUPPORT";

  useEffect(() => {
    (async () => {
      const own = await supabase.from("partner_broker").select("link").eq("user_id", userId).maybeSingle();
      let link = ((own.data as { link: string | null } | null)?.link || "").trim();
      if (!link) {
        const g = await supabase.from("site_settings").select("value").eq("key", "introducing_broker_url").maybeSingle();
        link = ((g.data as { value: string } | null)?.value || "").trim();
      }
      setUrl(link || null);
      const s = await supabase.from("partner_broker_stats").select("month,new_clients,funded_clients,lots,commission").eq("user_id", userId).order("month", { ascending: false });
      setRows(((s.data as Row[]) || []).map((r) => ({ ...r, lots: Number(r.lots), commission: Number(r.commission) })));
    })();
  }, [userId]);

  const shown = useMemo(() => {
    const list = rows || [];
    const now = new Date();
    if (range === "month") return list.filter((r) => r.month.slice(0, 7) === now.toISOString().slice(0, 7));
    if (range === "year") return list.filter((r) => r.month.slice(0, 4) === String(now.getFullYear()));
    return list;
  }, [rows, range]);
  const sum = (k: keyof Row) => shown.reduce((t, r) => t + Number(r[k]), 0);

  const tile = "rounded-xl border border-[#d8b259]/25 p-4";
  const lab = "text-xs uppercase tracking-[.16em] text-[#b9a778]";
  const pill = (on: boolean) => "rounded-full border px-3 py-1 text-xs " + (on ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4]");

  return (
    <section>
      <h2 className="font-display text-3xl font-semibold text-[#f4de9c]">Introducing Broker</h2>
      <p className="mt-1 text-sm text-[#b9a778]">Your broker link and your own numbers.</p>
      <div className="rule mt-4 !mx-0" aria-hidden="true" />

      <div className="card mt-6 p-6">
        <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Your broker link</h3>
        <p className="mt-2 text-sm leading-6">Share this link with your community so they can open their account.</p>
        {url === undefined && <p className="mt-4 text-sm text-[#b9a778]">Loading...</p>}
        {url === null && <p className="mt-4 text-sm text-[#b9a778]">Your link is being prepared. Message your account manager if you need it sooner.</p>}
        {url && (
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-gold !min-h-[44px]">Open broker sign-up</a>
            <button type="button" onClick={() => navigator.clipboard?.writeText(url)} className="btn btn-ghost !min-h-[44px]">Copy link</button>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Your numbers</h3>
        <div className="flex gap-2">
          <button type="button" onClick={() => setRange("month")} className={pill(range === "month")}>This month</button>
          <button type="button" onClick={() => setRange("year")} className={pill(range === "year")}>This year</button>
          <button type="button" onClick={() => setRange("all")} className={pill(range === "all")}>All time</button>
        </div>
      </div>

      {rows === null ? (
        <p className="mt-4 text-sm text-[#b9a778]">Loading...</p>
      ) : (rows || []).length === 0 ? (
        <p className="mt-4 rounded-xl border border-[#d8b259]/25 p-5 text-sm text-[#b9a778]">Your numbers will appear here once your account manager adds them. They are updated regularly.</p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className={tile}><div className={lab}>New clients</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{num(sum("new_clients"))}</div></div>
            <div className={tile}><div className={lab}>Funded clients</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{num(sum("funded_clients"))}</div></div>
            <div className={tile}><div className={lab}>Lots traded</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{num(sum("lots"), 2)}</div></div>
            <div className={tile}><div className={lab}>Commission</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{num(sum("commission"), 2)}</div></div>
          </div>
          <div className="card mt-5 overflow-x-auto p-5">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-[.14em] text-[#b9a778]">
                  <th className="py-2 pr-3 font-medium">Month</th>
                  <th className="py-2 pr-3 text-right font-medium">New</th>
                  <th className="py-2 pr-3 text-right font-medium">Funded</th>
                  <th className="py-2 pr-3 text-right font-medium">Lots</th>
                  <th className="py-2 text-right font-medium">Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d8b259]/15">
                {(rows || []).map((r) => (
                  <tr key={r.month}>
                    <td className="py-3 pr-3 text-[#f4de9c]">{monthName(r.month)}</td>
                    <td className="py-3 pr-3 text-right">{num(r.new_clients)}</td>
                    <td className="py-3 pr-3 text-right">{num(r.funded_clients)}</td>
                    <td className="py-3 pr-3 text-right">{num(r.lots, 2)}</td>
                    <td className="py-3 text-right">{num(r.commission, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="mt-6 text-sm text-[#b9a778]">Questions about your numbers? <a href={tg} target="_blank" rel="noopener noreferrer" className="text-[#f4de9c] underline">Message your account manager</a>.</p>
    </section>
  );
}
