"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/app/lib/supabase";

type Group = { id: string; code: string; chat_id: number | null; chat_title: string | null; linked_at: string | null };
type Ev = { message_id: number; kind: "signal" | "tp1" | "tp2" | "tp3" | "tp4" | "sl"; signal_message_id: number | null; side: string | null; symbol: string | null; happened_at: string };
type Range = "7" | "30" | "90" | "all";

const GOLD_LIGHT = "#f4de9c";
const RED = "#ef5b5b";
const num = (n: number) => new Intl.NumberFormat("en-GB").format(n);

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  return "OX-" + Array.from(arr, (b) => chars[b % chars.length]).join("");
}

export default function GroupSignals({ userId }: { userId: string }) {
  const [group, setGroup] = useState<Group | null | undefined>(undefined);
  const [events, setEvents] = useState<Ev[]>([]);
  const [range, setRange] = useState<Range>("30");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [bot, setBot] = useState("");

  const load = useCallback(async () => {
    const { data: g } = await supabase.from("signal_groups").select("id,code,chat_id,chat_title,linked_at").eq("user_id", userId).maybeSingle();
    setGroup((g as Group | null) || null);
    if (g && (g as Group).chat_id) {
      const { data: e } = await supabase
        .from("signal_events")
        .select("message_id,kind,signal_message_id,side,symbol,happened_at")
        .eq("group_id", (g as Group).id)
        .order("happened_at", { ascending: false })
        .range(0, 4999);
      setEvents((e as Ev[]) || []);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    supabase.from("site_settings").select("value").eq("key", "signals_bot_username").maybeSingle().then(({ data }) => setBot((data as { value: string } | null)?.value || ""));
  }, []);

  // while waiting for the bot to link, and once linked, keep the numbers fresh
  useEffect(() => {
    if (!group) return;
    const t = setInterval(load, group.chat_id ? 30000 : 8000);
    return () => clearInterval(t);
  }, [group, load]);

  async function createLink() {
    setBusy(true);
    setErr("");
    const { error } = await supabase.from("signal_groups").insert({ user_id: userId, code: makeCode() });
    setBusy(false);
    if (error) setErr("Could not start the link. Please try again.");
    else load();
  }

  async function unlink() {
    if (!group) return;
    if (!window.confirm("Unlink this group? Its saved signal counts will be deleted.")) return;
    await supabase.from("signal_groups").delete().eq("id", group.id);
    setEvents([]);
    setGroup(null);
  }

  const inRange = useMemo(() => {
    if (range === "all") return events;
    const d = new Date();
    d.setDate(d.getDate() - Number(range));
    const cut = d.getTime();
    return events.filter((e) => new Date(e.happened_at).getTime() >= cut);
  }, [events, range]);

  const count = (k: Ev["kind"]) => inRange.filter((e) => e.kind === k).length;
  const signals = inRange.filter((e) => e.kind === "signal");

  // outcome per signal, from the results attached to it
  const outcome = useMemo(() => {
    const m = new Map<number, Set<string>>();
    events.forEach((e) => {
      if (e.kind !== "signal" && e.signal_message_id) {
        const s = m.get(e.signal_message_id) || new Set<string>();
        s.add(e.kind);
        m.set(e.signal_message_id, s);
      }
    });
    return m;
  }, [events]);

  const won = signals.filter((s) => outcome.get(s.message_id)?.has("tp1")).length;
  const lost = signals.filter((s) => {
    const o = outcome.get(s.message_id);
    return o?.has("sl") && !o.has("tp1");
  }).length;
  const winRate = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : null;

  const pill = (on: boolean) => "rounded-full border px-3 py-1 text-xs " + (on ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4]");
  const tile = "rounded-xl border border-[#d8b259]/25 p-4";
  const lab = "text-xs uppercase tracking-[.16em] text-[#b9a778]";

  const header = (
    <>
      <h2 className="font-display text-3xl font-semibold text-[#f4de9c]">Group signals</h2>
      <p className="mt-1 text-sm text-[#b9a778]">Link your Telegram group and we count your signals and results for you.</p>
      <div className="rule mt-4 !mx-0" aria-hidden="true" />
    </>
  );

  if (group === undefined) return <section>{header}<p className="mt-6 text-[#b9a778]">Loading...</p></section>;

  if (group === null) {
    return (
      <section>
        {header}
        <div className="card mt-6 p-6">
          <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Link your Telegram group</h3>
          <p className="mt-2 text-sm leading-6">We count every signal you send, and every time a message says TP1, TP2, TP3, TP4 or SL was hit.</p>
          <button type="button" onClick={createLink} disabled={busy} className="btn btn-gold mt-5">{busy ? "Please wait..." : "Link my Telegram group"}</button>
          {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
        </div>
      </section>
    );
  }

  if (!group.chat_id) {
    return (
      <section>
        {header}
        <div className="card mt-6 p-6">
          <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Two steps to finish</h3>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6">
            <li>In Telegram, add <b className="text-[#f4de9c]">{bot ? "@" + bot.replace(/^@/, "") : "the OX signals bot"}</b> to your group or channel and make it an <b>admin</b>.</li>
            <li>In that group, send this message exactly:</li>
          </ol>
          <div className="mt-4 select-all rounded-xl border border-[#d8b259]/40 bg-black/40 px-4 py-3 text-center font-mono text-lg tracking-wider text-[#f4de9c]">/link {group.code}</div>
          <p className="mt-4 text-sm text-[#b9a778]">This page updates by itself as soon as the bot sees the message. You can delete the message afterwards.</p>
          <button type="button" onClick={unlink} className="mt-5 rounded-full border border-red-400/50 px-4 py-1.5 text-sm text-red-300 hover:bg-red-500/10">Cancel</button>
        </div>
      </section>
    );
  }

  const recent = signals.slice(0, 15);

  return (
    <section>
      {header}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#b9a778]">Linked: <span className="text-[#f4de9c]">{group.chat_title || "your group"}</span></p>
        <div className="flex flex-wrap gap-2">
          {(["7", "30", "90", "all"] as const).map((r) => (
            <button key={r} type="button" onClick={() => setRange(r)} className={pill(range === r)}>{r === "all" ? "All time" : r + " days"}</button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
        <div className={tile}><div className={lab}>Signals sent</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{num(signals.length)}</div></div>
        <div className={tile}><div className={lab}>Win rate</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{winRate === null ? "-" : winRate + "%"}</div></div>
        <div className={tile}><div className={lab}>SL hit</div><div className="mt-1 text-2xl font-semibold" style={{ color: count("sl") > 0 ? RED : GOLD_LIGHT }}>{num(count("sl"))}</div></div>
        {(["tp1", "tp2", "tp3", "tp4"] as const).map((k) => (
          <div key={k} className={tile}><div className={lab}>{k.toUpperCase()} hit</div><div className="mt-1 text-2xl font-semibold text-[#f4de9c]">{num(count(k))}</div></div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-6 text-[#b9a778]">Win rate is signals that reached TP1, out of signals that reached TP1 or hit SL. Signals still running are not counted yet.</p>

      <div className="card mt-6 p-5 md:p-6">
        <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Latest signals</h3>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-[#b9a778]">No signals in this time frame yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#d8b259]/15">
            {recent.map((s) => {
              const o = outcome.get(s.message_id);
              const tags = ["tp1", "tp2", "tp3", "tp4", "sl"].filter((k) => o?.has(k));
              return (
                <li key={s.message_id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span>
                    <span className="font-semibold text-[#f4de9c]">{(s.side || "").toUpperCase()} {s.symbol || ""}</span>
                    <span className="ml-3 text-[#b9a778]">{new Date(s.happened_at).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {tags.length === 0 && <span className="rounded-full border border-[#d8b259]/30 px-2.5 py-0.5 text-xs text-[#b9a778]">Open</span>}
                    {tags.map((k) => (
                      <span key={k} className={"rounded-full border px-2.5 py-0.5 text-xs " + (k === "sl" ? "border-red-400/50 text-red-300" : "border-emerald-400/50 text-emerald-300")}>{k.toUpperCase()}</span>
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <button type="button" onClick={unlink} className="mt-6 rounded-full border border-red-400/50 px-4 py-1.5 text-sm text-red-300 hover:bg-red-500/10">Unlink group</button>
    </section>
  );
}
