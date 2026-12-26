"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/app/lib/supabase";

type Acct = {
  id: string;
  platform: "instagram" | "tiktok" | "youtube";
  handle: string;
  display_name: string | null;
  status: string;
  status_message: string | null;
  sync_requested: boolean;
  last_synced_at: string | null;
  total_views: number | null;
  video_count: number | null;
  auto_connected: boolean | null;
};
type Stat = { account_id: string; day: string; followers: number; views: number | null; source: string; gained?: number | null; lost?: number | null };
type Video = { account_id: string; video_id: string; title: string | null; thumbnail_url: string | null; published_at: string; views: number; likes: number; comments: number; permalink?: string | null };

const PLATFORMS = [
  { key: "instagram", label: "Instagram", unit: "followers", auto: false },
  { key: "tiktok", label: "TikTok", unit: "followers", auto: false },
  { key: "youtube", label: "YouTube", unit: "subscribers", auto: true },
] as const;

const GOLD = "#d8b259";
const GOLD_LIGHT = "#f4de9c";
const RED = "#ef5b5b";

const plat = (k: string) => PLATFORMS.find((p) => p.key === k) || PLATFORMS[0];
const num = (n: number) => new Intl.NumberFormat("en-GB").format(Math.round(n));
const signed = (n: number) => (n > 0 ? "+" : n < 0 ? "-" : "") + num(Math.abs(n));
const todayKey = () => new Date().toISOString().slice(0, 10);

function daysAgoKey(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

// Latest number, and the change compared with n days ago (or the first number we have).
function growth(stats: Stat[], n: number) {
  if (stats.length === 0) return { now: null as number | null, change: 0, pct: null as number | null };
  const now = stats[stats.length - 1].followers;
  const key = daysAgoKey(n);
  let base = stats[0].followers;
  for (const s of stats) {
    if (s.day <= key) base = s.followers;
  }
  const change = now - base;
  return { now, change, pct: base > 0 ? (change / base) * 100 : null };
}


// ---- month by month: gained and lost followers from the daily numbers ----
type MonthRow = { month: string; end: number; gained: number; lost: number; views: number | null };

function monthly(stats: Stat[]): MonthRow[] {
  const rows = new Map<string, MonthRow>();
  for (let i = 0; i < stats.length; i++) {
    const m = stats[i].day.slice(0, 7);
    const r = rows.get(m) || { month: m, end: stats[i].followers, gained: 0, lost: 0, views: null };
    r.end = stats[i].followers;
    if (i > 0) {
      if (stats[i].gained !== null && stats[i].gained !== undefined) {
        r.gained += stats[i].gained as number;
        r.lost += (stats[i].lost as number) || 0;
      } else {
        const d = stats[i].followers - stats[i - 1].followers;
        if (d > 0) r.gained += d;
        else r.lost += -d;
      }
      const v1 = stats[i].views;
      const v0 = stats[i - 1].views;
      if (v1 !== null && v1 !== undefined && v0 !== null && v0 !== undefined && v1 >= v0) r.views = (r.views || 0) + (v1 - v0);
    }
    rows.set(m, r);
  }
  return Array.from(rows.values()).sort((a, b) => (a.month < b.month ? 1 : -1)).slice(0, 12);
}

// ---- best time to post: average engagement by weekday and time of day (UK time) ----
const BANDS = [
  { key: "morning", label: "Morning", hint: "6am-12pm", from: 6, to: 12 },
  { key: "afternoon", label: "Afternoon", hint: "12-5pm", from: 12, to: 17 },
  { key: "evening", label: "Evening", hint: "5-10pm", from: 17, to: 22 },
  { key: "night", label: "Night", hint: "10pm-6am", from: 22, to: 30 },
] as const;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_FULL: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

function ukSlot(iso: string): { day: string; band: number } {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(new Date(iso));
  const day = (parts.find((p) => p.type === "weekday")?.value || "Mon").slice(0, 3);
  let hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  if (hour < 6) hour += 24;
  const band = BANDS.findIndex((b) => hour >= b.from && hour < b.to);
  return { day, band: band < 0 ? 3 : band };
}

function BestTime({ videos, noun }: { videos: Video[]; noun: string }) {
  const cutoff = Date.now() - 2 * 86400000;
  const usable = videos.filter((v) => v.views > 0 && new Date(v.published_at).getTime() < cutoff);
  const cells: { sum: number; n: number }[][] = DAYS.map(() => BANDS.map(() => ({ sum: 0, n: 0 })));
  const byDay = DAYS.map(() => ({ sum: 0, n: 0 }));
  const byBand = BANDS.map(() => ({ sum: 0, n: 0 }));
  usable.forEach((v) => {
    const { day, band } = ukSlot(v.published_at);
    const di = DAYS.indexOf(day);
    if (di < 0) return;
    const eng = ((v.likes + v.comments) / v.views) * 100;
    cells[di][band].sum += eng;
    cells[di][band].n += 1;
    byDay[di].sum += eng;
    byDay[di].n += 1;
    byBand[band].sum += eng;
    byBand[band].n += 1;
  });
  if (usable.length < 5) {
    return <p className="mt-4 rounded-xl border border-[#d8b259]/25 p-6 text-sm text-[#b9a778]">The best-time breakdown appears once there are at least 5 {noun} that are more than 2 days old. Right now there {usable.length === 1 ? "is" : "are"} {usable.length}.</p>;
  }
  const avg = (c: { sum: number; n: number }) => (c.n ? c.sum / c.n : null);
  let max = 0;
  cells.forEach((row) => row.forEach((c) => { const a = avg(c); if (a !== null && a > max) max = a; }));
  const pick = (list: { sum: number; n: number }[]) => {
    let best = -1;
    let bv = -1;
    list.forEach((c, i) => { const a = avg(c); if (a !== null && c.n >= 2 && a > bv) { bv = a; best = i; } });
    return best;
  };
  const bd = pick(byDay);
  const bb = pick(byBand);
  let topD = -1;
  let topB = -1;
  let tv = -1;
  cells.forEach((row, di) => row.forEach((c, bi) => { const a = avg(c); if (a !== null && c.n >= 2 && a > tv) { tv = a; topD = di; topB = bi; } }));

  return (
    <div className="mt-4">
      {topD >= 0 ? (
        <p className="text-base leading-7">
          Your best slot so far is <span className="font-semibold text-[#f4de9c]">{DAY_FULL[DAYS[topD]]} {BANDS[topB].label.toLowerCase()}</span> ({BANDS[topB].hint}), with {tv.toFixed(1)}% average engagement.
          {bd >= 0 && bb >= 0 && <> Best day overall: {DAY_FULL[DAYS[bd]]}. Best time of day: {BANDS[bb].label.toLowerCase()}.</>}
        </p>
      ) : (
        <p className="text-base leading-7">Post a few more videos and we will pick your strongest slot. Each slot needs at least 2 videos.</p>
      )}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-center text-xs">
          <thead>
            <tr>
              <th />
              {BANDS.map((b) => <th key={b.key} className="pb-1 font-normal text-[#b9a778]">{b.label}<div className="text-[10px]">{b.hint}</div></th>)}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((d, di) => (
              <tr key={d}>
                <th className="pr-2 text-right font-normal text-[#b9a778]">{d}</th>
                {BANDS.map((b, bi) => {
                  const c = cells[di][bi];
                  const a = avg(c);
                  const top = di === topD && bi === topB;
                  const alpha = a !== null && max > 0 ? 0.1 + 0.6 * (a / max) : 0;
                  return (
                    <td key={b.key} title={a === null ? "No videos" : c.n + " video" + (c.n === 1 ? "" : "s") + ", " + a.toFixed(2) + "% engagement"} className="rounded-lg border py-3" style={{ borderColor: top ? GOLD_LIGHT : "rgba(216,178,89,.18)", background: a === null ? "rgba(0,0,0,.35)" : "rgba(216,178,89," + alpha.toFixed(2) + ")", color: a === null ? "#6f6446" : "#fff6dc", fontWeight: top ? 700 : 500 }}>
                      {a === null ? "-" : a.toFixed(1) + "%"}
                      {a !== null && <div className="text-[10px] opacity-70">{c.n} video{c.n === 1 ? "" : "s"}</div>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-6 text-[#b9a778]">Engagement is likes plus comments divided by views. Times are UK time. Based on {usable.length} {noun} that are more than 2 days old. More {noun} make this more accurate.</p>
    </div>
  );
}

function RecentVideos({ videos, noun }: { videos: Video[]; noun: string }) {
  const [shown, setShown] = useState(6);
  if (videos.length === 0) return <p className="mt-4 rounded-xl border border-[#d8b259]/25 p-6 text-sm text-[#b9a778]">Your {noun} appear here after the first update.</p>;
  return (
    <div className="mt-4">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {videos.slice(0, shown).map((v) => {
          const eng = v.views > 0 ? ((v.likes + v.comments) / v.views) * 100 : 0;
          return (
            <a key={v.video_id} href={v.permalink || "https://www.youtube.com/watch?v=" + v.video_id} target="_blank" rel="noopener noreferrer" className="card lift flex flex-col overflow-hidden">
              {v.thumbnail_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.thumbnail_url} alt="" className="aspect-video w-full object-cover" loading="lazy" />
              )}
              <div className="p-4">
                <h3 className="line-clamp-2 text-sm font-semibold text-[#f4de9c]">{v.title || "Untitled"}</h3>
                <p className="mt-1 text-xs text-[#b9a778]">{new Date(v.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                  <div><div className="font-semibold text-[#f4de9c]">{num(v.views)}</div><div className="text-[#b9a778]">views</div></div>
                  <div><div className="font-semibold text-[#f4de9c]">{num(v.likes)}</div><div className="text-[#b9a778]">likes</div></div>
                  <div><div className="font-semibold text-[#f4de9c]">{num(v.comments)}</div><div className="text-[#b9a778]">comments</div></div>
                  <div><div className="font-semibold text-[#f4de9c]">{eng.toFixed(1)}%</div><div className="text-[#b9a778]">engaged</div></div>
                </div>
              </div>
            </a>
          );
        })}
      </div>
      {videos.length > shown && <button type="button" onClick={() => setShown(shown + 6)} className="btn btn-ghost mt-5">Show more {noun}</button>}
    </div>
  );
}

function MonthTable({ stats }: { stats: Stat[] }) {
  const rows = monthly(stats);
  if (rows.length === 0 || stats.length < 2) return <p className="mt-4 rounded-xl border border-[#d8b259]/25 p-6 text-sm text-[#b9a778]">The month-by-month table appears once there are at least two days of numbers.</p>;
  const fmt = (m: string) => new Date(m + "-01T00:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-[.14em] text-[#b9a778]">
            <th className="py-2 pr-3 font-normal">Month</th>
            <th className="py-2 pr-3 text-right font-normal">Followers at end</th>
            <th className="py-2 pr-3 text-right font-normal">Gained</th>
            <th className="py-2 pr-3 text-right font-normal">Lost</th>
            <th className="py-2 pr-3 text-right font-normal">Net</th>
            <th className="py-2 text-right font-normal">Views gained</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const net = r.gained - r.lost;
            return (
              <tr key={r.month} className="border-t border-[#d8b259]/15">
                <td className="py-3 pr-3 text-[#f4de9c]">{fmt(r.month)}</td>
                <td className="py-3 pr-3 text-right">{num(r.end)}</td>
                <td className="py-3 pr-3 text-right" style={{ color: GOLD_LIGHT }}>+{num(r.gained)}</td>
                <td className="py-3 pr-3 text-right" style={{ color: r.lost > 0 ? RED : "#b9a778" }}>{r.lost > 0 ? "-" + num(r.lost) : "0"}</td>
                <td className="py-3 pr-3 text-right font-semibold" style={{ color: net < 0 ? RED : GOLD_LIGHT }}>{signed(net)}</td>
                <td className="py-3 text-right">{r.views === null ? "-" : "+" + num(r.views)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 text-xs leading-6 text-[#b9a778]">Gained and lost come from day-to-day changes in the follower count, so a day with both new and lost followers shows only the difference.</p>
    </div>
  );
}

function FollowersChart({ stats, unit }: { stats: Stat[]; unit: string }) {
  const [range, setRange] = useState<"30" | "90" | "all">("all");
  const [hover, setHover] = useState<number | null>(null);

  const pts = useMemo(() => {
    if (range === "all") return stats;
    const key = daysAgoKey(Number(range));
    return stats.filter((s) => s.day >= key);
  }, [stats, range]);

  const W = 860;
  const H = 280;
  const L = 64;
  const R = 16;
  const T = 16;
  const B = 34;

  if (pts.length < 2) {
    return <p className="mt-6 rounded-xl border border-[#d8b259]/25 p-6 text-sm text-[#b9a778]">The growth chart appears once there are at least two days of numbers.</p>;
  }

  const vals = pts.map((p) => p.followers);
  let min = Math.min(...vals);
  let max = Math.max(...vals);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const pad = (max - min) * 0.12;
  min = Math.max(0, min - pad);
  max += pad;
  const t0 = new Date(pts[0].day + "T00:00:00").getTime();
  const t1 = new Date(pts[pts.length - 1].day + "T00:00:00").getTime();
  const x = (d: string) => L + ((new Date(d + "T00:00:00").getTime() - t0) / Math.max(1, t1 - t0)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const line = pts.map((p, i) => (i ? "L" : "M") + x(p.day).toFixed(1) + " " + y(p.followers).toFixed(1)).join(" ");
  const area = line + " L" + x(pts[pts.length - 1].day).toFixed(1) + " " + (H - B) + " L" + x(pts[0].day).toFixed(1) + " " + (H - B) + " Z";
  const ticks = [0, 1, 2, 3, 4].map((i) => min + ((max - min) * i) / 4);
  const fmtDay = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const hp = hover !== null ? pts[hover] : null;

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    let bd = Infinity;
    pts.forEach((p, i) => {
      const d = Math.abs(x(p.day) - px);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    setHover(best);
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-h-[24px] text-sm">
          {hp ? (
            <>
              <span className="text-[#b9a778]">{fmtDay(hp.day)}</span>
              <span className="ml-3 font-semibold text-[#f4de9c]">{num(hp.followers)} {unit}</span>
            </>
          ) : (
            <span className="text-[#b9a778]">Hover over the chart to see a day</span>
          )}
        </div>
        <div className="flex gap-2 text-xs">
          {(["30", "90", "all"] as const).map((r) => (
            <button key={r} type="button" onClick={() => setRange(r)} className={"rounded-full border px-3 py-1 " + (range === r ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4]")}>
              {r === "all" ? "All" : r + " days"}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox={"0 0 " + W + " " + H} className="mt-3 w-full" role="img" aria-label={"Growth chart. " + num(vals[vals.length - 1]) + " " + unit + " now."} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="sg-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={GOLD} stopOpacity="0.35" />
            <stop offset="1" stopColor={GOLD} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d8b259" strokeOpacity="0.12" />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#b9a778">{num(v)}</text>
          </g>
        ))}
        <path d={area} fill="url(#sg-fill)" />
        <path d={line} fill="none" stroke={GOLD_LIGHT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <text x={L} y={H - 10} fontSize="11" fill="#b9a778">{fmtDay(pts[0].day)}</text>
        <text x={W - R} y={H - 10} textAnchor="end" fontSize="11" fill="#b9a778">{fmtDay(pts[pts.length - 1].day)}</text>
        {hp && (
          <g>
            <line x1={x(hp.day)} x2={x(hp.day)} y1={T} y2={H - B} stroke="#f4de9c" strokeOpacity="0.4" strokeDasharray="3 3" />
            <circle cx={x(hp.day)} cy={y(hp.followers)} r="5" fill="#050403" stroke={GOLD_LIGHT} strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function SocialGrowth({ userId }: { userId: string }) {
  const [accts, setAccts] = useState<Acct[] | null>(null);
  const [stats, setStats] = useState<Stat[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [newPlat, setNewPlat] = useState<string>("youtube");
  const [newHandle, setNewHandle] = useState("");
  const [busy, setBusy] = useState(false);
  const [meta, setMeta] = useState<{ appId: string; configId: string } | null>(null);
  const [tt, setTt] = useState<{ key: string; scopes: string } | null>(null);
  const [igMsg, setIgMsg] = useState<{ status: string; message: string | null } | null>(null);

  const [mDay, setMDay] = useState(todayKey());
  const [mVal, setMVal] = useState("");

  const load = useCallback(async () => {
    const { data: a } = await supabase
      .from("social_accounts")
      .select("id,platform,handle,display_name,status,status_message,sync_requested,last_synced_at,total_views,video_count,auto_connected")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });
    const list = (a as Acct[]) || [];
    setAccts(list);
    setSel((cur) => (cur && list.some((x) => x.id === cur) ? cur : list[0]?.id ?? null));
    if (list.length) {
      const { data: vids } = await supabase.from("social_videos").select("account_id,video_id,title,thumbnail_url,published_at,views,likes,comments,permalink").in("account_id", list.map((x) => x.id)).order("published_at", { ascending: false }).limit(300);
      setVideos(((vids as Video[]) || []).map((v) => ({ ...v, views: Number(v.views), likes: Number(v.likes), comments: Number(v.comments) })));
      const { data: s } = await supabase.from("social_stats").select("account_id,day,followers,views,source,gained,lost").in("account_id", list.map((x) => x.id)).order("day", { ascending: true }).range(0, 4999);
      setStats(((s as Stat[]) || []).map((r) => ({ ...r, followers: Number(r.followers), views: r.views === null || r.views === undefined ? null : Number(r.views), gained: r.gained === null || r.gained === undefined ? null : Number(r.gained), lost: r.lost === null || r.lost === undefined ? null : Number(r.lost) })));
    } else {
      setStats([]);
      setVideos([]);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .in("key", ["meta_app_id", "meta_config_id", "tiktok_client_key", "tiktok_scopes"])
      .then(({ data }) => {
        const m: Record<string, string> = {};
        (data || []).forEach((r: { key: string; value: string }) => (m[r.key] = r.value));
        if (m.meta_app_id && m.meta_config_id) setMeta({ appId: m.meta_app_id, configId: m.meta_config_id });
        if (m.tiktok_client_key) setTt({ key: m.tiktok_client_key, scopes: m.tiktok_scopes || "user.info.basic,user.info.stats,video.list" });
      });
  }, []);

  useEffect(() => {
    supabase
      .from("social_oauth_codes")
      .select("status,message,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        const r = data && data[0];
        if (r && Date.now() - new Date(r.created_at).getTime() < 86400000 && r.status !== "done") setIgMsg({ status: r.status, message: r.message });
      });
  }, [userId, accts]);

  function connectInstagram() {
    if (!meta) return;
    if (window.location.hostname !== "www.ox-capital.co.uk" && window.location.hostname !== "localhost") {
      window.location.href = "https://www.ox-capital.co.uk/partner";
      return;
    }
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    const state = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
    try { localStorage.setItem("ox_social_state", "instagram:" + state); } catch {}
    const url =
      "https://www.facebook.com/dialog/oauth?client_id=" + encodeURIComponent(meta.appId) +
      "&config_id=" + encodeURIComponent(meta.configId) +
      "&override_default_response_type=true&response_type=code" +
      "&redirect_uri=" + encodeURIComponent("https://www.ox-capital.co.uk/social/callback") +
      "&state=instagram:" + state;
    window.location.href = url;
  }

  function connectTikTok() {
    if (!tt) return;
    if (window.location.hostname !== "www.ox-capital.co.uk" && window.location.hostname !== "localhost") {
      window.location.href = "https://www.ox-capital.co.uk/partner";
      return;
    }
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    const state = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
    try { localStorage.setItem("ox_social_state", "tiktok:" + state); } catch {}
    window.location.href =
      "https://www.tiktok.com/v2/auth/authorize/?client_key=" + encodeURIComponent(tt.key) +
      "&scope=" + encodeURIComponent(tt.scopes) +
      "&response_type=code&redirect_uri=" + encodeURIComponent("https://www.ox-capital.co.uk/social/callback") +
      "&state=tiktok:" + state;
  }

  useEffect(() => {
    if (!accts?.some((a) => (a.platform === "youtube" || a.platform === "instagram" || a.platform === "tiktok") && (a.status === "pending" || a.sync_requested))) return;
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [accts, load]);

  const perAcct = useMemo(() => {
    const m = new Map<string, Stat[]>();
    stats.forEach((s) => {
      const arr = m.get(s.account_id) || [];
      arr.push(s);
      m.set(s.account_id, arr);
    });
    return m;
  }, [stats]);

  const acct = accts?.find((a) => a.id === sel) || null;
  const mine = acct ? perAcct.get(acct.id) || [] : [];
  const info = acct ? plat(acct.platform) : PLATFORMS[0];
  const noun = acct?.platform === "youtube" || acct?.platform === "tiktok" ? "videos" : "posts";
  const isAuto = info.auto || ((acct?.platform === "instagram" || acct?.platform === "tiktok") && !!acct?.auto_connected);
  const myVideos = acct ? videos.filter((v) => v.account_id === acct.id) : [];
  const commentsTotal = myVideos.reduce((t, v) => t + v.comments, 0);
  const g7 = growth(mine, 7);
  const g30 = growth(mine, 30);

  // all accounts added together, day by day (an account counts from its first number, so adding one does not make a jump)
  const combined = useMemo<Stat[]>(() => {
    const series = (accts || []).map((a) => perAcct.get(a.id) || []).filter((x) => x.length > 0);
    if (series.length === 0) return [];
    const days = Array.from(new Set(series.flatMap((x) => x.map((r) => r.day)))).sort();
    const idx = series.map(() => -1);
    return days.map((day) => {
      let total = 0;
      series.forEach((x, i) => {
        while (idx[i] + 1 < x.length && x[idx[i] + 1].day <= day) idx[i]++;
        total += (idx[i] >= 0 ? x[idx[i]] : x[0]).followers;
      });
      return { account_id: "all", day, followers: total, views: null, source: "auto" };
    });
  }, [accts, perAcct]);

  const byPlatform = useMemo(() => {
    return PLATFORMS.map((p) => {
      const list = (accts || []).filter((a) => a.platform === p.key);
      let now = 0;
      let change = 0;
      list.forEach((a) => {
        const g = growth(perAcct.get(a.id) || [], 30);
        if (g.now !== null) {
          now += g.now;
          change += g.change;
        }
      });
      return { p, count: list.length, now, change };
    }).filter((x) => x.count > 0);
  }, [accts, perAcct]);

  const totals = useMemo(() => {
    let now = 0;
    let change = 0;
    (accts || []).forEach((a) => {
      const g = growth(perAcct.get(a.id) || [], 30);
      if (g.now !== null) {
        now += g.now;
        change += g.change;
      }
    });
    return { now, change };
  }, [accts, perAcct]);

  function cleanHandle(raw: string): string {
    let h = raw.trim();
    const m = h.match(/(?:youtube\.com\/|instagram\.com\/|tiktok\.com\/)@?([A-Za-z0-9._-]+)/i);
    if (m) h = m[1];
    return h.replace(/^@+/, "").replace(/\s+/g, "").slice(0, 60);
  }

  async function addAccount(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const handle = cleanHandle(newHandle);
    if (!handle) return setErr("Please type the account name (the part after the @).");
    setBusy(true);
    setErr("");
    setMsg("");
    const { error } = await supabase.from("social_accounts").insert({ user_id: userId, platform: newPlat, handle });
    setBusy(false);
    if (error) return setErr(error.message.includes("duplicate") ? "That account is already added." : error.message.includes("row-level") ? "You can add up to 6 accounts." : "Sorry, we could not add that account. (" + error.message + ")");
    setNewHandle("");
    setShowAdd(false);
    setMsg(newPlat === "youtube" ? "Added. Your subscriber count appears within a few minutes." : "Added. Type in your current follower count below to start your chart.");
    load();
  }

  async function saveNumber(e: React.FormEvent) {
    e.preventDefault();
    if (!acct) return;
    const v = Number(mVal.replace(/[, ]/g, ""));
    if (!Number.isInteger(v) || v < 0) return setErr("Please type the number of followers as a whole number.");
    setErr("");
    setMsg("");
    const upd = await supabase.from("social_stats").update({ followers: v }).eq("account_id", acct.id).eq("day", mDay).eq("source", "manual").select("day");
    if (upd.error) return setErr("Sorry, we could not save that number. (" + upd.error.message + ")");
    if (!upd.data || upd.data.length === 0) {
      const ins = await supabase.from("social_stats").insert({ account_id: acct.id, day: mDay, followers: v, source: "manual" });
      if (ins.error) return setErr(ins.error.message.includes("duplicate") ? "That day already has an automatic number." : "Sorry, we could not save that number. (" + ins.error.message + ")");
    }
    setMVal("");
    setMsg("Saved.");
    load();
  }

  async function refresh() {
    if (!acct) return;
    await supabase.from("social_accounts").update({ sync_requested: true }).eq("id", acct.id);
    setMsg("Refresh requested. Your numbers update within a few minutes.");
    load();
  }

  async function remove() {
    if (!acct) return;
    if (!window.confirm("Remove @" + acct.handle + "? Its saved numbers will be deleted.")) return;
    await supabase.from("social_accounts").delete().eq("id", acct.id);
    setMsg("");
    load();
  }

  const tile = "rounded-xl border border-[#d8b259]/25 bg-black/40 p-4";
  const lab = "text-xs uppercase tracking-[.16em] text-[#b9a778]";
  const col = (n: number) => (n < 0 ? RED : GOLD_LIGHT);

  return (
    <div>
      <h1 className="font-display gold-text text-4xl font-semibold md:text-5xl">Social growth</h1>
      <div className="rule mt-5 !mx-0" aria-hidden="true" />
      <p className="mt-4 max-w-[62ch] text-base leading-7">Watch your followers grow across Instagram, TikTok and YouTube, all in one place.</p>

      {accts === null && <p className="mt-8 text-[#b9a778]">Loading...</p>}

      {accts && (
        <>
          {accts.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
              <div className={tile}><div className={lab}>Total audience</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{num(totals.now)}</div></div>
              <div className={tile}><div className={lab}>Last 30 days</div><div className="mt-1 text-xl font-semibold" style={{ color: col(totals.change) }}>{signed(totals.change)}</div></div>
              <div className={tile + " col-span-2 md:col-span-1"}><div className={lab}>Accounts</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{accts.length}</div></div>
            </div>
          )}

          {accts.length > 0 && (
            <section className="card mt-6 p-5 md:p-7" aria-labelledby="sg-all">
              <h2 id="sg-all" className="font-display text-2xl font-semibold text-[#f4de9c]">Audience growth, all platforms</h2>
              <FollowersChart stats={combined} unit="followers" />
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {byPlatform.map((x) => (
                  <div key={x.p.key} className={tile}>
                    <div className={lab}>{x.p.label}</div>
                    <div className="mt-1 flex items-baseline gap-3">
                      <span className="text-xl font-semibold text-[#f4de9c]">{num(x.now)}</span>
                      <span className="text-sm font-semibold" style={{ color: col(x.change) }}>{signed(x.change)} in 30 days</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {accts.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {accts.map((a) => (
                <button key={a.id} type="button" onClick={() => setSel(a.id)} className={"rounded-full border px-4 py-2 text-sm transition " + (sel === a.id ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/40 text-[#ebdcb4] hover:border-[#f4de9c]")}>
                  {plat(a.platform).label} &middot; @{a.handle}
                </button>
              ))}
            </div>
          )}

          {acct && (
            <>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className={acct.status === "error" ? "text-red-400" : "text-[#b9a778]"}>
                  {isAuto
                    ? acct.status === "connected"
                      ? "Updating automatically" + (acct.last_synced_at ? ", last checked " + new Date(acct.last_synced_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "")
                      : acct.status === "error"
                      ? acct.status_message || "Could not read this account right now."
                      : "Waiting for the first update. This can take a few minutes."
                    : "Type in your number below. Automatic updates for " + info.label + " are coming."}
                </p>
                <div className="flex flex-wrap gap-3">
                  {isAuto && <button type="button" onClick={refresh} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">Refresh now</button>}
                  <button type="button" onClick={remove} className="rounded-full border border-red-400/50 px-4 py-1.5 text-red-300 hover:bg-red-500/10">Remove</button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className={tile}><div className={lab}>{info.unit} now</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{g7.now === null ? "-" : num(g7.now)}</div></div>
                <div className={tile}><div className={lab}>Last 7 days</div><div className="mt-1 text-xl font-semibold" style={{ color: col(g7.change) }}>{g7.now === null ? "-" : signed(g7.change)}</div></div>
                <div className={tile}><div className={lab}>Last 30 days</div><div className="mt-1 text-xl font-semibold" style={{ color: col(g30.change) }}>{g30.now === null ? "-" : signed(g30.change)}</div></div>
                <div className={tile}><div className={lab}>30-day growth</div><div className="mt-1 text-xl font-semibold" style={{ color: col(g30.change) }}>{g30.pct === null ? "-" : (g30.pct > 0 ? "+" : "") + g30.pct.toFixed(1) + "%"}</div></div>
              </div>

              {isAuto && (
                <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                  <div className={tile}><div className={lab}>Total views</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{acct.total_views === null || acct.total_views === undefined ? "-" : num(Number(acct.total_views))}</div></div>
                  <div className={tile}><div className={lab}>{noun[0].toUpperCase() + noun.slice(1)}</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{acct.video_count === null || acct.video_count === undefined ? "-" : num(acct.video_count)}</div></div>
                  <div className={tile}><div className={lab}>Comments (latest {myVideos.length})</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{num(commentsTotal)}</div></div>
                  <div className={tile}><div className={lab}>Likes (latest {myVideos.length})</div><div className="mt-1 text-xl font-semibold text-[#f4de9c]">{num(myVideos.reduce((t, v) => t + v.likes, 0))}</div></div>
                </div>
              )}

              <section className="card mt-6 p-5 md:p-7" aria-labelledby="sg-h">
                <h2 id="sg-h" className="font-display text-2xl font-semibold text-[#f4de9c]">{info.label} growth</h2>
                <FollowersChart stats={mine} unit={info.unit} />
              </section>

              <section className="card mt-6 p-5 md:p-7" aria-labelledby="sg-m">
                <h2 id="sg-m" className="font-display text-2xl font-semibold text-[#f4de9c]">Month by month</h2>
                <MonthTable stats={mine} />
              </section>

              {isAuto ? (
                <>
                  <section className="card mt-6 p-5 md:p-7" aria-labelledby="sg-v">
                    <h2 id="sg-v" className="font-display text-2xl font-semibold text-[#f4de9c]">Recent {noun}</h2>
                    <RecentVideos videos={myVideos} noun={noun} />
                  </section>
                  <section className="card mt-6 p-5 md:p-7" aria-labelledby="sg-b">
                    <h2 id="sg-b" className="font-display text-2xl font-semibold text-[#f4de9c]">Best time to post</h2>
                    <BestTime videos={myVideos} noun={noun} />
                  </section>
                </>
              ) : (
                <p className="mt-6 rounded-xl border border-[#d8b259]/25 p-5 text-sm leading-6 text-[#b9a778]">Recent posts, views, comments and the best time to post appear for {info.label} once automatic {info.label} updates are switched on. YouTube already has them.</p>
              )}

              <section className="card mt-6 p-5 md:p-7">
                <h2 className="font-display text-xl font-semibold text-[#f4de9c]">{isAuto ? "Add a number by hand (optional)" : "Add today\u2019s number"}</h2>
                <form onSubmit={saveNumber} className="mt-4 flex flex-wrap items-end gap-4">
                  <label className="block text-sm">Date<input type="date" value={mDay} max={todayKey()} onChange={(e) => setMDay(e.target.value)} required className="field !w-auto" /></label>
                  <label className="block text-sm">{info.unit[0].toUpperCase() + info.unit.slice(1)}<input value={mVal} onChange={(e) => setMVal(e.target.value)} inputMode="numeric" required className="field !w-44" /></label>
                  <button type="submit" className="btn btn-gold">Save</button>
                </form>
              </section>
            </>
          )}

          {msg && <p className="mt-4 text-sm text-emerald-300">{msg}</p>}
          {err && <p className="mt-4 text-sm text-red-400">{err}</p>}

          {(meta || tt) && accts.length < 6 && (
            <div className="card mt-6 p-6 md:p-8">
              <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Connect Instagram and TikTok automatically</h2>
              <p className="mt-2 max-w-[70ch] text-sm leading-6 text-[#b9a778]">
                Log in and we read your followers, posts and videos, views, likes and comments by ourselves. We can only read: we never post or change anything. Instagram must be a Business or Creator account that sits in a Meta business portfolio.
              </p>
              {igMsg && (
                <p className={"mt-3 text-sm " + (igMsg.status === "error" ? "text-red-400" : "text-emerald-300")}>
                  {igMsg.status === "error" ? igMsg.message || "The last connection did not work." : "Your last connection is being read now. This takes a minute or two."}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                {meta && <button type="button" onClick={connectInstagram} className="btn btn-gold">Connect Instagram</button>}
                {tt && <button type="button" onClick={connectTikTok} className="btn btn-gold">Connect TikTok</button>}
              </div>
            </div>
          )}

          <div className="mt-6">
            {accts.length >= 6 ? (
              <p className="text-sm text-[#b9a778]">You have added the maximum of 6 accounts.</p>
            ) : !showAdd ? (
              <button type="button" onClick={() => { setShowAdd(true); setErr(""); }} className="btn btn-gold">{accts.length === 0 ? "Add a social account" : "Add another account"}</button>
            ) : (
              <form onSubmit={addAccount} className="card p-6 md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Add a social account</h2>
                  <button type="button" onClick={() => setShowAdd(false)} className="text-sm text-[#b9a778] hover:text-[#f4de9c]">Cancel</button>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">Platform
                    <select value={newPlat} onChange={(e) => setNewPlat(e.target.value)} className="field">
                      {PLATFORMS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                    </select>
                  </label>
                  <label className="block text-sm">Account name (without the @)<input value={newHandle} onChange={(e) => setNewHandle(e.target.value)} placeholder="e.g. oxcapital" maxLength={80} required className="field" /></label>
                </div>
                <p className="mt-3 text-xs leading-6 text-[#b9a778]">
                  {newPlat === "youtube"
                    ? "We read your public subscriber count automatically, so your channel needs to show its subscriber count. Use your channel handle."
                    : "For now you type in your follower count and we draw your growth chart. Automatic updates for " + plat(newPlat).label + " are coming."}
                </p>
                <button type="submit" disabled={busy} className="btn btn-gold mt-4">{busy ? "Adding..." : "Add account"}</button>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );
}
