"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import VaultGate from "@/app/components/VaultGate";

const TABS = [
  { key: "calendar", title: "Economic calendar" },
  { key: "size", title: "Position size" },
  { key: "pip", title: "Pip and profit" },
  { key: "sessions", title: "Market sessions" },
];

const field = "field mt-1";
const lab = "block text-sm text-[#ebdcb4]";
const out = "rounded-xl border border-[#d8b259]/25 p-4";
const outLab = "text-xs uppercase tracking-[.16em] text-[#b9a778]";
const outVal = "mt-1 text-2xl font-semibold text-[#f4de9c]";
const num = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(",", ".")));
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? new Intl.NumberFormat("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d }).format(n) : "-");

function Note({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-xs leading-5 text-[#b9a778]">{children}</p>;
}

/* ---------- Economic calendar ---------- */
function Calendar() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.innerHTML = "";
    const inner = document.createElement("div");
    inner.className = "tradingview-widget-container__widget";
    el.appendChild(inner);
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
    s.async = true;
    s.textContent = JSON.stringify({ colorTheme: "dark", isTransparent: true, width: "100%", height: "620", locale: "en", importanceFilter: "0,1", currencyFilter: "GBP,USD,EUR,JPY,AUD,CAD,CHF,NZD" });
    el.appendChild(s);
  }, []);
  return (
    <div>
      <p className="text-sm leading-6">Big news can move the market fast. Check this before you trade, and avoid new trades around the red and orange items. Times are shown for your own time zone.</p>
      <div ref={box} className="tradingview-widget-container card mt-5 min-h-[620px] overflow-hidden p-2" />
      <Note>Calendar by TradingView. If it does not load, try refreshing, or open your own calendar in a new tab.</Note>
    </div>
  );
}

/* ---------- Position size ---------- */
function Size() {
  const [cur, setCur] = useState("£");
  const [bal, setBal] = useState("1000");
  const [risk, setRisk] = useState("1");
  const [stop, setStop] = useState("20");
  const [pv, setPv] = useState("7.5");
  const b = num(bal), r = num(risk), st = num(stop), p = num(pv);
  const ok = b > 0 && r > 0 && st > 0 && p > 0;
  const money = ok ? (b * r) / 100 : NaN;
  const lots = ok ? Math.floor((money / (st * p)) * 100) / 100 : NaN;
  const real = ok ? lots * st * p : NaN;
  return (
    <div>
      <p className="text-sm leading-6">Work out how big your trade should be, so a loss stays inside your risk rule. This is the same sum as Sheet 3 of the Trading Plan.</p>
      <div className="card mt-5 grid gap-4 p-5 sm:grid-cols-2">
        <label className={lab}>Money symbol
          <select value={cur} onChange={(e) => setCur(e.target.value)} className={field}><option value="£">£ Pounds</option><option value="$">$ Dollars</option><option value="€">€ Euros</option></select>
        </label>
        <label className={lab}>Account size ({cur})<input value={bal} onChange={(e) => setBal(e.target.value)} inputMode="decimal" className={field} /></label>
        <label className={lab}>Risk on this trade (%)<input value={risk} onChange={(e) => setRisk(e.target.value)} inputMode="decimal" className={field} /></label>
        <label className={lab}>Stop loss size (pips)<input value={stop} onChange={(e) => setStop(e.target.value)} inputMode="decimal" className={field} /></label>
        <label className={lab + " sm:col-span-2"}>Value of 1 pip for 1 lot ({cur})<input value={pv} onChange={(e) => setPv(e.target.value)} inputMode="decimal" className={field} /></label>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className={out}><div className={outLab}>Money at risk</div><div className={outVal}>{ok ? cur + fmt(money) : "-"}</div></div>
        <div className={out}><div className={outLab}>Trade size</div><div className={outVal}>{ok ? fmt(lots) + " lots" : "-"}</div></div>
        <div className={out}><div className={outLab}>Real risk at that size</div><div className={outVal}>{ok ? cur + fmt(real) : "-"}</div></div>
      </div>
      <Note>Trade size = money at risk &divide; (stop in pips &times; value of 1 pip per lot), rounded down to 0.01. The value of a pip depends on the market and on your account currency, so check yours with your broker. Many brokers show it in the trade ticket or the contract details. Education only. Trading is risky, and you can lose money.</Note>
    </div>
  );
}

/* ---------- Pip and profit ---------- */
function Pip() {
  const [cur, setCur] = useState("£");
  const [lots, setLots] = useState("0.1");
  const [pv, setPv] = useState("7.5");
  const [stop, setStop] = useState("20");
  const [target, setTarget] = useState("40");
  const l = num(lots), p = num(pv), s = num(stop), t = num(target);
  const ok = l > 0 && p > 0;
  const loss = ok && s > 0 ? l * s * p : NaN;
  const win = ok && t > 0 ? l * t * p : NaN;
  const rr = s > 0 && t > 0 ? t / s : NaN;
  return (
    <div>
      <p className="text-sm leading-6">See what a trade makes or loses before you take it, and check that the reward is worth the risk.</p>
      <div className="card mt-5 grid gap-4 p-5 sm:grid-cols-2">
        <label className={lab}>Money symbol
          <select value={cur} onChange={(e) => setCur(e.target.value)} className={field}><option value="£">£ Pounds</option><option value="$">$ Dollars</option><option value="€">€ Euros</option></select>
        </label>
        <label className={lab}>Trade size (lots)<input value={lots} onChange={(e) => setLots(e.target.value)} inputMode="decimal" className={field} /></label>
        <label className={lab}>Value of 1 pip for 1 lot ({cur})<input value={pv} onChange={(e) => setPv(e.target.value)} inputMode="decimal" className={field} /></label>
        <label className={lab}>Stop loss (pips)<input value={stop} onChange={(e) => setStop(e.target.value)} inputMode="decimal" className={field} /></label>
        <label className={lab + " sm:col-span-2"}>Take profit (pips)<input value={target} onChange={(e) => setTarget(e.target.value)} inputMode="decimal" className={field} /></label>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className={out}><div className={outLab}>If the stop is hit</div><div className="mt-1 text-2xl font-semibold text-red-300">{Number.isFinite(loss) ? "-" + cur + fmt(loss) : "-"}</div></div>
        <div className={out}><div className={outLab}>If the target is hit</div><div className="mt-1 text-2xl font-semibold text-emerald-300">{Number.isFinite(win) ? "+" + cur + fmt(win) : "-"}</div></div>
        <div className={out}><div className={outLab}>Reward to risk</div><div className={outVal}>{Number.isFinite(rr) ? "1 : " + fmt(rr, 1) : "-"}</div></div>
      </div>
      <Note>Profit = lots &times; pips &times; value of 1 pip per lot. This does not include spread, commission or swap, so real results will differ a little. Education only. Trading is risky, and you can lose money.</Note>
    </div>
  );
}

/* ---------- Market sessions ---------- */
const SESS = [
  { name: "Sydney", tz: "Australia/Sydney", open: 7, close: 16 },
  { name: "Tokyo", tz: "Asia/Tokyo", open: 9, close: 18 },
  { name: "London", tz: "Europe/London", open: 8, close: 17 },
  { name: "New York", tz: "America/New_York", open: 8, close: 17 },
];

function offsetMin(tz: string, at: Date) {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at);
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - Math.floor(at.getTime() / 60000) * 60000) / 60000;
}
const hhmm = (m: number) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

function Sessions() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <p className="text-[#b9a778]">Loading...</p>;

  const ukOff = offsetMin("Europe/London", now);
  const ukMin = ((Math.floor(now.getTime() / 60000) + ukOff) % 1440 + 1440) % 1440;
  const rows = SESS.map((s) => {
    const off = offsetMin(s.tz, now);
    const localMin = ((Math.floor(now.getTime() / 60000) + off) % 1440 + 1440) % 1440;
    const wd = new Date(now.getTime() + off * 60000).getUTCDay();
    const open = wd >= 1 && wd <= 5 && localMin >= s.open * 60 && localMin < s.close * 60;
    const startUK = (((s.open * 60 - off + ukOff) % 1440) + 1440) % 1440;
    const endUK = (((s.close * 60 - off + ukOff) % 1440) + 1440) % 1440;
    return { ...s, open, startUK, endUK };
  });
  const segs = (a: number, b: number) => (a < b ? [[a, b]] : [[a, 1440], [0, b]]);
  const overlap = rows.find((r) => r.name === "London")!.open && rows.find((r) => r.name === "New York")!.open;
  const weekend = [0, 6].includes(new Date(now.getTime() + ukOff * 60000).getUTCDay());

  return (
    <div>
      <p className="text-sm leading-6">The market is busiest when sessions overlap, especially London and New York. All times below are UK time. Now it is <span className="text-[#f4de9c]">{hhmm(ukMin)}</span> in the UK.</p>
      {overlap && <p className="mt-3 inline-block rounded-full border border-emerald-400/60 px-3 py-1 text-xs uppercase tracking-[.14em] text-emerald-300">London and New York are both open</p>}
      {weekend && <p className="mt-3 text-sm text-[#b9a778]">It is the weekend, so most markets are closed. Bitcoin trades all the time.</p>}
      <div className="card mt-5 p-5">
        <div className="space-y-5">
          {rows.map((r) => (
            <div key={r.name}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-[#f4de9c]">{r.name}</span>
                <span className="text-[#ebdcb4]">{hhmm(r.startUK)} to {hhmm(r.endUK)} &middot; <span className={r.open ? "text-emerald-300" : "text-[#b9a778]"}>{r.open ? "Open" : "Closed"}</span></span>
              </div>
              <div className="relative mt-2 h-3 rounded-full bg-[#d8b259]/10">
                {segs(r.startUK, r.endUK).map(([a, b], i) => (
                  <div key={i} className={"absolute top-0 h-3 rounded-full " + (r.open ? "bg-gradient-to-r from-[#b9a778] to-[#f4de9c]" : "bg-[#d8b259]/40")} style={{ left: (a / 1440) * 100 + "%", width: ((b - a) / 1440) * 100 + "%" }} />
                ))}
                <div className="absolute -top-1 h-5 w-[2px] bg-white" style={{ left: (ukMin / 1440) * 100 + "%" }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[10px] text-[#b9a778]"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
        <p className="mt-2 text-xs text-[#b9a778]">The white line is the time now.</p>
      </div>
      <Note>Session hours are the usual banking hours in each city, Monday to Friday, and they move with summer and winter clock changes. Brokers can differ a little. Education only.</Note>
    </div>
  );
}

function Tools() {
  const [tab, setTab] = useState("calendar");
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t && TABS.some((x) => x.key === t)) setTab(t);
  }, []);
  const pick = (k: string) => {
    setTab(k);
    window.history.replaceState(null, "", "/tools?tab=" + k);
  };
  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/members" className="inline-block py-3 text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Members Vault</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Trading tools</h1>
      <p className="mt-2 text-[#b9a778]">Simple tools to help you plan before you trade.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} type="button" onClick={() => pick(t.key)} aria-current={tab === t.key ? "page" : undefined}
            className={"rounded-full border px-4 py-2 text-sm " + (tab === t.key ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4] hover:border-[#f4de9c]/70")}>{t.title}</button>
        ))}
      </div>
      <div className="mt-6">
        {tab === "calendar" && <Calendar />}
        {tab === "size" && <Size />}
        {tab === "pip" && <Pip />}
        {tab === "sessions" && <Sessions />}
      </div>
    </main>
  );
}

export default function ToolsPage() {
  return <VaultGate>{() => <Tools />}</VaultGate>;
}
