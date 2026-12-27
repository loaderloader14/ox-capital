"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/app/lib/supabase";
import { encryptPassword } from "@/app/lib/mt5crypto";

type Conn = {
  id: string;
  nickname: string | null;
  account_number: number;
  server: string;
  status: string;
  status_message: string | null;
  currency: string | null;
  balance: number | null;
  equity: number | null;
  sync_requested: boolean;
  last_synced_at: string | null;
};
type Day = { day: string; pnl: number; deposits: number; trades: number; wins: number };

const CURRENCIES = ["GBP", "USD", "EUR", "AUD", "CAD", "CHF", "JPY", "NZD", "SGD", "ZAR", "AED"];
const SERVERS = ["MonetaMarkets-Live", "MonetaMarkets-Demo"];
const GOLD = "#d8b259";
const GOLD_LIGHT = "#f4de9c";
const RED = "#ef5b5b";

function money(n: number, cur?: string | null, sign = false): string {
  const abs = Math.abs(n);
  let body: string;
  try {
    body = new Intl.NumberFormat("en-GB", { style: "currency", currency: cur || "USD", maximumFractionDigits: 2 }).format(abs);
  } catch {
    body = abs.toFixed(2);
  }
  if (n < 0) return "-" + body;
  return (sign && n > 0 ? "+" : "") + body;
}

function compact(n: number): string {
  const a = Math.abs(n);
  const s = a >= 10000 ? (a / 1000).toFixed(1) + "k" : a >= 1000 ? (a / 1000).toFixed(2) + "k" : a.toFixed(a < 100 ? 2 : 0);
  return (n > 0 ? "+" : n < 0 ? "-" : "") + s;
}

/* ---------- growth chart ---------- */

function GrowthChart({ days, currency }: { days: Day[]; currency: string | null }) {
  const [range, setRange] = useState<"30" | "90" | "all">("all");
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);

  const pts = useMemo(() => {
    let cum = 0;
    const all = days.map((d) => {
      cum += d.pnl;
      return { day: d.day, pnl: d.pnl, cum };
    });
    if (range === "all") return all;
    const cut = new Date();
    cut.setDate(cut.getDate() - Number(range));
    const key = cut.toISOString().slice(0, 10);
    return all.filter((p) => p.day >= key);
  }, [days, range]);

  const W = 860;
  const H = 300;
  const L = 64;
  const R = 16;
  const T = 16;
  const B = 34;

  if (pts.length < 2) {
    return <p className="mt-6 rounded-xl border border-[#d8b259]/25 p-6 text-sm text-[#b9a778]">The growth chart appears once there are at least two days of trading history.</p>;
  }

  const vals = pts.map((p) => p.cum);
  let min = Math.min(0, ...vals);
  let max = Math.max(0, ...vals);
  if (min === max) max = min + 1;
  const pad = (max - min) * 0.08;
  min -= pad;
  max += pad;
  const x = (i: number) => L + (i / (pts.length - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const line = pts.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.cum).toFixed(1)).join(" ");
  const area = line + " L" + x(pts.length - 1).toFixed(1) + " " + y(Math.max(min, Math.min(0, max))).toFixed(1) + " L" + x(0).toFixed(1) + " " + y(Math.max(min, Math.min(0, max))).toFixed(1) + " Z";

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => min + ((max - min) * i) / ticks);
  const fmtDay = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const xLabels = [0, Math.floor((pts.length - 1) / 2), pts.length - 1];

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const svg = ref.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - L) / (W - L - R)) * (pts.length - 1));
    setHover(Math.max(0, Math.min(pts.length - 1, i)));
  }

  const hp = hover === null ? null : pts[hover];
  const last = pts[pts.length - 1];

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-h-[44px] text-sm">
          {hp ? (
            <>
              <span className="text-[#b9a778]">{new Date(hp.day + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
              <span className="ml-3 font-semibold text-[#f4de9c]">{money(hp.cum, currency, true)} total</span>
              <span className="ml-3 text-[#ebdcb4]">{money(hp.pnl, currency, true)} that day</span>
            </>
          ) : (
            <>
              <span className="text-[#b9a778]">Total profit and loss</span>
              <span className="ml-3 font-semibold text-[#f4de9c]">{money(last.cum, currency, true)}</span>
            </>
          )}
        </div>
        <div className="flex gap-2 text-xs">
          {([["30", "30 days"], ["90", "90 days"], ["all", "All"]] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setRange(k)} className={"rounded-full border px-3 py-1 " + (range === k ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/30 text-[#ebdcb4]")}>{l}</button>
          ))}
        </div>
      </div>
      <svg
        ref={ref}
        viewBox={"0 0 " + W + " " + H}
        className="mt-2 w-full touch-none"
        role="img"
        aria-label={"Account growth chart. Total profit and loss is " + money(last.cum, currency, true) + " over " + pts.length + " trading days."}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GOLD} stopOpacity="0.32" />
            <stop offset="100%" stopColor={GOLD} stopOpacity="0" />
          </linearGradient>
        </defs>
        {yTicks.map((v, i) => (
          <g key={i}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d8b259" strokeOpacity="0.12" />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#b9a778">{compact(v)}</text>
          </g>
        ))}
        {min < 0 && max > 0 && <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke="#d8b259" strokeOpacity="0.45" strokeDasharray="4 4" />}
        <path d={area} fill="url(#gfill)" />
        <path d={line} fill="none" stroke={GOLD_LIGHT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {xLabels.map((i, k) => (
          <text key={i} x={x(i)} y={H - 10} textAnchor={k === 0 ? "start" : k === 2 ? "end" : "middle"} fontSize="11" fill="#b9a778">{fmtDay(pts[i].day)}</text>
        ))}
        {hover !== null && hp && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#f4de9c" strokeOpacity="0.5" />
            <circle cx={x(hover)} cy={y(hp.cum)} r="5" fill={GOLD_LIGHT} stroke="#050403" strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
}

/* ---------- calendar ---------- */

function Calendar({ days, currency }: { days: Day[]; currency: string | null }) {
  const byDay = useMemo(() => {
    const m = new Map<string, Day>();
    days.forEach((d) => m.set(d.day, d));
    return m;
  }, [days]);

  const lastDay = days.length ? days[days.length - 1].day : null;
  const [cursor, setCursor] = useState(() => {
    const base = lastDay ? new Date(lastDay + "T00:00:00") : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  let monthPnl = 0;
  let tradingDays = 0;
  for (let d = 1; d <= count; d++) {
    const k = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
    const row = byDay.get(k);
    if (row && row.trades > 0) {
      monthPnl += row.pnl;
      tradingDays++;
    }
  }

  const title = cursor.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d8b259]/40 text-[#f4de9c] hover:bg-[#d8b259]/15">&lsaquo;</button>
          <div className="font-display min-w-[10ch] text-center text-2xl font-semibold text-[#f4de9c]">{title}</div>
          <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d8b259]/40 text-[#f4de9c] hover:bg-[#d8b259]/15">&rsaquo;</button>
        </div>
        <div className="text-sm">
          <span className="text-[#b9a778]">Month total </span>
          <span className="font-semibold" style={{ color: monthPnl < 0 ? RED : GOLD_LIGHT }}>{money(monthPnl, currency, true)}</span>
          <span className="ml-3 text-[#b9a778]">{tradingDays} trading day{tradingDays === 1 ? "" : "s"}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] uppercase tracking-[.16em] text-[#b9a778] sm:gap-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1.5 sm:gap-2">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} className="aspect-square sm:aspect-[5/4]" />;
          const k = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
          const row = byDay.get(k);
          const traded = row && row.trades > 0;
          const pos = traded && row.pnl > 0;
          const neg = traded && row.pnl < 0;
          const style: React.CSSProperties = pos
            ? { background: "linear-gradient(160deg, rgba(244,222,156,.28), rgba(216,178,89,.12))", borderColor: "rgba(216,178,89,.75)" }
            : neg
            ? { background: "rgba(239,91,91,.14)", borderColor: "rgba(239,91,91,.7)" }
            : traded
            ? { background: "rgba(255,255,255,.04)", borderColor: "rgba(216,178,89,.3)" }
            : { background: "rgba(0,0,0,.35)", borderColor: "rgba(216,178,89,.12)" };
          return (
            <div
              key={i}
              style={style}
              className="flex aspect-square flex-col justify-between rounded-lg border p-1.5 sm:aspect-[5/4] sm:p-2"
              title={traded ? k + ": " + money(row.pnl, currency, true) + " from " + row.trades + " trade" + (row.trades === 1 ? "" : "s") : k}
            >
              <span className="text-[11px] leading-none text-[#b9a778] sm:text-xs">{d}</span>
              {traded && (
                <span className="text-right text-[11px] font-semibold leading-tight sm:text-sm" style={{ color: neg ? RED : GOLD_LIGHT }}>{compact(row.pnl)}</span>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#b9a778]">
        <span className="flex items-center gap-2"><i className="inline-block h-3 w-3 rounded-sm border" style={{ borderColor: GOLD, background: "rgba(216,178,89,.3)" }} /> Profit day (+)</span>
        <span className="flex items-center gap-2"><i className="inline-block h-3 w-3 rounded-sm border" style={{ borderColor: RED, background: "rgba(239,91,91,.2)" }} /> Loss day (-)</span>
      </div>
    </div>
  );
}

/* ---------- connect form ---------- */

function ConnectForm({ userId, onAdded }: { userId: string; onAdded: () => void }) {
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [f, setF] = useState({ nickname: "", account: "", server: SERVERS[0], password: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "mt5_public_key")
      .maybeSingle()
      .then(({ data }) => setKey(data?.value || null));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !key) return;
    const acct = Number(f.account.trim());
    if (!Number.isInteger(acct) || acct <= 0) return setErr("The account number should be digits only.");
    if (!f.password) return setErr("Please enter your investor password.");
    setBusy(true);
    setErr("");
    try {
      const enc = await encryptPassword(key, f.password);
      const { error } = await supabase.from("mt5_connections").insert({
        user_id: userId,
        nickname: f.nickname.trim() || null,
        account_number: acct,
        server: f.server,
        encrypted_password: enc,
      });
      if (error) {
        setErr(error.message.includes("duplicate") ? "That account is already connected." : error.message.includes("row-level") ? "You can connect up to 3 accounts." : "Sorry, we could not connect that account. Please try again.");
      } else {
        setF({ nickname: "", account: "", server: SERVERS[0], password: "" });
        onAdded();
      }
    } catch {
      setErr("Your browser could not lock the password safely, so nothing was saved.");
    }
    setBusy(false);
  }

  if (key === undefined) return <p className="mt-4 text-sm text-[#b9a778]">Loading...</p>;
  if (key === null) {
    return <p className="mt-4 rounded-xl border border-[#d8b259]/30 p-5 text-sm text-[#b9a778]">Account connection is being set up. Please check back soon.</p>;
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2" autoComplete="off">
      <label className="block text-sm">Account name (optional)<input value={f.nickname} onChange={(e) => setF({ ...f, nickname: e.target.value })} maxLength={40} placeholder="e.g. My main account" className="field" /></label>
      <label className="block text-sm">MT5 account number<input value={f.account} onChange={(e) => setF({ ...f, account: e.target.value })} inputMode="numeric" required className="field" /></label>
      <label className="block text-sm">Server
        <select value={f.server} onChange={(e) => setF({ ...f, server: e.target.value })} className="field">
          {SERVERS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <label className="block text-sm">Investor password (read-only)<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required autoComplete="new-password" className="field" /></label>
      <div className="sm:col-span-2">
        <p className="text-xs leading-6 text-[#b9a778]">
          The investor password is a separate read-only password. It can look at your account but it cannot place trades or move money. Never use your main trading password here. It is locked in your browser before it is saved, and nobody on the site can read it back. You can set an investor password in MT5 (right-click your account in the Navigator and choose Change Password) or ask Moneta Markets support.
        </p>
        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
        <button type="submit" disabled={busy} className="btn btn-gold mt-4">{busy ? "Connecting..." : "Connect account"}</button>
      </div>
    </form>
  );
}

/* ---------- panel ---------- */



export default function ProgressionPanel({ userId }: { userId: string }) {
  const [conns, setConns] = useState<Conn[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [days, setDays] = useState<Day[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState("");

  const loadConns = useCallback(async () => {
    const { data } = await supabase
      .from("mt5_connections")
      .select("id,nickname,account_number,server,status,status_message,currency,balance,equity,sync_requested,last_synced_at")
      .order("created_at", { ascending: true });
    const list = (data as Conn[]) || [];
    setConns(list);
    setSel((cur) => (cur && list.some((c) => c.id === cur) ? cur : list[0]?.id ?? null));
  }, []);

  useEffect(() => {
    loadConns();
  }, [loadConns]);

  useEffect(() => {
    if (!conns?.some((c) => c.status === "pending" || c.status === "syncing" || c.sync_requested)) return;
    const t = setInterval(loadConns, 15000);
    return () => clearInterval(t);
  }, [conns, loadConns]);

  const loadDays = useCallback(async (id: string) => {
    const { data } = await supabase.from("mt5_daily").select("day,pnl,deposits,trades,wins").eq("connection_id", id).order("day", { ascending: true }).range(0, 4999);
    setDays(((data as Day[]) || []).map((d) => ({ ...d, pnl: Number(d.pnl), deposits: Number(d.deposits) })));
  }, []);

  useEffect(() => {
    if (sel) loadDays(sel);
    else setDays([]);
  }, [sel, loadDays, conns]);

  const conn = conns?.find((c) => c.id === sel) || null;
  const cur = conn?.currency || null;

  const [disp, setDisp] = useState("");
  const [rate, setRate] = useState<number | null>(null);
  const [rateErr, setRateErr] = useState("");

  useEffect(() => {
    try {
      const v = window.localStorage.getItem("ox_display_currency");
      if (v) setDisp(v);
    } catch {}
  }, []);

  useEffect(() => {
    setRate(null);
    setRateErr("");
    if (!cur || !disp || disp === cur) return;
    let dead = false;
    fetch("https://api.frankfurter.dev/v1/latest?base=" + encodeURIComponent(cur) + "&symbols=" + encodeURIComponent(disp))
      .then((r) => r.json())
      .then((j) => {
        if (dead) return;
        const v = j && j.rates ? Number(j.rates[disp]) : NaN;
        if (v > 0) setRate(v);
        else setRateErr("Could not get the exchange rate for that currency right now.");
      })
      .catch(() => {
        if (!dead) setRateErr("Could not get the exchange rate right now. Showing your account currency.");
      });
    return () => {
      dead = true;
    };
  }, [cur, disp]);

  function pickCurrency(v: string) {
    setDisp(v);
    try {
      window.localStorage.setItem("ox_display_currency", v);
    } catch {}
  }

  const mult = rate && disp && disp !== cur ? rate : 1;
  const shownCur = mult !== 1 ? disp : cur;
  const daysShown = useMemo(() => (mult === 1 ? days : days.map((d) => ({ ...d, pnl: d.pnl * mult }))), [days, mult]);

  const stats = useMemo(() => {
    const traded = daysShown.filter((d) => d.trades > 0);
    const total = traded.reduce((s, d) => s + d.pnl, 0);
    const winDays = traded.filter((d) => d.pnl > 0).length;
    const best = traded.reduce<Day | null>((b, d) => (!b || d.pnl > b.pnl ? d : b), null);
    const worst = traded.reduce<Day | null>((b, d) => (!b || d.pnl < b.pnl ? d : b), null);
    const trades = traded.reduce((s, d) => s + d.trades, 0);
    return { total, winRate: traded.length ? Math.round((winDays / traded.length) * 100) : null, best, worst, trades, daysCount: traded.length };
  }, [daysShown]);

  async function refresh() {
    if (!conn) return;
    await supabase.from("mt5_connections").update({ sync_requested: true }).eq("id", conn.id);
    setMsg("Refresh requested. Your numbers update within a few minutes.");
    loadConns();
  }

  async function rename() {
    if (!conn) return;
    const name = window.prompt("Name this account", conn.nickname || "");
    if (name === null) return;
    await supabase.from("mt5_connections").update({ nickname: name.trim().slice(0, 40) || null }).eq("id", conn.id);
    loadConns();
  }

  async function remove() {
    if (!conn) return;
    if (!window.confirm("Disconnect account " + conn.account_number + "? Its saved password and history will be deleted.")) return;
    await supabase.from("mt5_connections").delete().eq("id", conn.id);
    setMsg("");
    loadConns();
  }

  const statusText = (c: Conn) =>
    c.status === "connected"
      ? "Connected" + (c.last_synced_at ? ", updated " + new Date(c.last_synced_at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" }) : "")
      : c.status === "error"
      ? c.status_message || "Could not connect. Check your details."
      : c.status === "syncing"
      ? "Reading your account..."
      : "Waiting for the first update. This can take a few minutes.";

  const stat = "rounded-xl border border-[#d8b259]/25 bg-black/40 p-4";

  return (
    <div>
      <h1 className="font-display gold-text text-4xl font-semibold md:text-5xl">Account Progression</h1>
      <div className="rule mt-5 !mx-0" aria-hidden="true" />
      <p className="mt-4 max-w-[62ch] text-base leading-7">Watch your growth, day by day. Gold days are profit. Red days are losses.</p>

      {conns === null && <p className="mt-8 text-[#b9a778]">Loading...</p>}

      {conns && (
        <>
          {conns.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {conns.map((c) => (
                <button key={c.id} type="button" onClick={() => setSel(c.id)} className={"rounded-full border px-4 py-2 text-sm transition " + (sel === c.id ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4] hover:border-[#f4de9c]")}>
                  {c.nickname || "Account"} &middot; {c.account_number}
                </button>
              ))}
            </div>
          )}

          {conn ? (
            <>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className={conn.status === "error" ? "text-red-400" : "text-[#b9a778]"}>{statusText(conn)}</p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={refresh} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">Refresh now</button>
                  <button type="button" onClick={rename} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">Rename</button>
                  <button type="button" onClick={remove} className="rounded-full border border-red-400/50 px-4 py-1.5 text-red-300 hover:bg-red-500/10">Disconnect</button>
                </div>
              </div>
              {msg && <p className="mt-2 text-sm text-emerald-300">{msg}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                <label htmlFor="dispcur" className="text-[#b9a778]">Show amounts in</label>
                <select id="dispcur" value={disp} onChange={(e) => pickCurrency(e.target.value)} className="field !mt-0 !w-auto !py-1.5">
                  <option value="">Account currency{cur ? " (" + cur + ")" : ""}</option>
                  {CURRENCIES.filter((c) => c !== cur).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {mult !== 1 && <span className="text-xs text-[#b9a778]">Converted from {cur} at today&rsquo;s rate (1 {cur} = {rate?.toFixed(4)} {disp}). Approximate. Your broker&rsquo;s figures stay in {cur}.</span>}
                {rateErr && <span className="text-xs text-red-300">{rateErr}</span>}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className={stat}><div className="text-xs uppercase tracking-[.16em] text-[#b9a778]">Balance</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{conn.balance === null ? "-" : money(Number(conn.balance) * mult, shownCur)}</div></div>
                <div className={stat}><div className="text-xs uppercase tracking-[.16em] text-[#b9a778]">Equity</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{conn.equity === null ? "-" : money(Number(conn.equity) * mult, shownCur)}</div></div>
                <div className={stat}><div className="text-xs uppercase tracking-[.16em] text-[#b9a778]">Total profit and loss</div><div className="mt-1 text-xl font-semibold" style={{ color: stats.total < 0 ? RED : GOLD_LIGHT }}>{money(stats.total, shownCur, true)}</div></div>
                <div className={stat}><div className="text-xs uppercase tracking-[.16em] text-[#b9a778]">Winning days</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{stats.winRate === null ? "-" : stats.winRate + "%"}</div><div className="text-xs text-[#b9a778]">{stats.daysCount} trading days, {stats.trades} trades</div></div>
              </div>
            </>
          ) : (
            <p className="mt-6 text-sm text-[#b9a778]">No account connected yet. Connect one with the button below and your growth chart and calendar will fill in.</p>
          )}

          <section className="card mt-6 p-5 md:p-7" aria-labelledby="growth">
            <h2 id="growth" className="font-display text-2xl font-semibold text-[#f4de9c]">Account growth</h2>
            <GrowthChart days={daysShown} currency={shownCur} />
          </section>

          <section className="card mt-6 p-5 md:p-7" aria-labelledby="cal">
            <h2 id="cal" className="font-display text-2xl font-semibold text-[#f4de9c]">Profit and loss calendar</h2>
            <Calendar key={(conn?.id || "none") + days.length + (shownCur || "")} days={daysShown} currency={shownCur} />
            {(stats.best || stats.worst) && (
              <p className="mt-5 text-xs text-[#b9a778]">
                {stats.best && <>Best day {new Date(stats.best.day + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: {money(stats.best.pnl, shownCur, true)}. </>}
                {stats.worst && stats.worst.pnl < 0 && <>Worst day {new Date(stats.worst.day + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: {money(stats.worst.pnl, shownCur, true)}.</>}
              </p>
            )}
          </section>

          <div className="mt-6">
            {conns.length >= 3 ? (
              <p className="text-sm text-[#b9a778]">You have connected the maximum of 3 accounts. Disconnect one to add another.</p>
            ) : !showForm ? (
              <button type="button" onClick={() => setShowForm(true)} className="btn btn-gold">{conns.length === 0 ? "Connect account" : "Connect another account"}</button>
            ) : (
              <div className="card p-6 md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Connect your MT5 account</h2>
                  <button type="button" onClick={() => setShowForm(false)} className="text-sm text-[#b9a778] hover:text-[#f4de9c]">Cancel</button>
                </div>
                <ConnectForm userId={userId} onAdded={() => { setShowForm(false); loadConns(); }} />
              </div>
            )}
          </div>
          <p className="mt-6 text-xs text-[#b9a778]">Days follow your broker&rsquo;s server time. Figures come from your trading history and are for tracking only. This is not financial advice.</p>
        </>
      )}
    </div>
  );
}
