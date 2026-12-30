"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";
import { fixUrl } from "@/app/lib/fixUrl";

const KEYS = [
  { key: "welcome_video_url", label: "Welcome video on the homepage (YouTube or Vimeo link)" },
  { key: "signals_telegram_link", label: "Private signals Telegram channel invite link" },
  { key: "introducing_broker_url", label: "Introducing Broker link for partners (the broker sign-up link)" },
  { key: "zoom_link", label: "Google Meet link for the Wednesday and Friday calls" },
  { key: "contact_telegram_link", label: "Telegram link for the Contact page (shown publicly)" },
  { key: "vault_telegram_link", label: "Telegram link for Ox Vault enquiries (shown publicly)" },
  { key: "auto_copy_guide_url", label: "Auto copying SET UP GUIDE link (button on the dashboard card)" },
  { key: "auto_copy_url", label: "Auto copying link on the member dashboard (leave empty to show Coming soon)" },
  { key: "social_instagram_url", label: "Instagram page link for the footer icon (leave empty to hide the icon)" },
  { key: "social_tiktok_url", label: "TikTok page link for the footer icon (leave empty to hide the icon)" },
  { key: "social_telegram_url", label: "Telegram channel link for the footer icon (leave empty to hide the icon)" },
];

type Ev = { id: string; title: string; location: string | null; starts_at: string; details: string | null };

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [events, setEvents] = useState<Ev[]>([]);
  const [msg, setMsg] = useState("");
  const [ev, setEv] = useState({ title: "", location: "", starts_at: "", details: "" });

  const load = useCallback(async () => {
    const { data } = await supabase.from("site_settings").select("key,value");
    const m: Record<string, string> = {};
    (data || []).forEach((r: { key: string; value: string }) => (m[r.key] = r.value));
    setVals(m);
    const e = await supabase.from("events").select("id,title,location,starts_at,details").order("starts_at", { ascending: true });
    setEvents((e.data as Ev[]) || []);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    for (const k of KEYS) {
      const { error } = await supabase.from("site_settings").upsert({ key: k.key, value: fixUrl(vals[k.key]), updated_at: new Date().toISOString() });
      if (error) return setMsg("Could not save: " + error.message);
    }
    setMsg("Saved.");
  }

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!ev.title.trim() || !ev.starts_at) return;
    const { error } = await supabase.from("events").insert({
      title: ev.title.trim(),
      location: ev.location.trim() || null,
      starts_at: new Date(ev.starts_at).toISOString(),
      details: ev.details.trim() || null,
    });
    if (error) return setMsg("Could not add the event: " + error.message);
    setEv({ title: "", location: "", starts_at: "", details: "" });
    load();
  }

  async function removeEvent(r: Ev) {
    if (!window.confirm("Delete the event \"" + r.title + "\"?")) return;
    await supabase.from("events").delete().eq("id", r.id);
    load();
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: links and events</h1>

      <form onSubmit={save} className="card mt-6 space-y-4 p-6">
        <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Links</h2>
        {KEYS.map((k) => (
          <label key={k.key} className="block text-sm">{k.label}
            <input value={vals[k.key] || ""} onChange={(e) => setVals({ ...vals, [k.key]: e.target.value })} placeholder="https://" className="field" />
          </label>
        ))}
        <button type="submit" className="btn btn-gold">Save links</button>
        {msg && <p className="text-sm text-emerald-300">{msg}</p>}
      </form>

      <form onSubmit={addEvent} className="card mt-8 space-y-4 p-6">
        <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Add an in-person lesson</h2>
        <label className="block text-sm">Title<input value={ev.title} onChange={(e) => setEv({ ...ev, title: e.target.value })} required className="field" /></label>
        <label className="block text-sm">Where (town or venue)<input value={ev.location} onChange={(e) => setEv({ ...ev, location: e.target.value })} className="field" /></label>
        <label className="block text-sm">Date and time (your own time zone)<input type="datetime-local" value={ev.starts_at} onChange={(e) => setEv({ ...ev, starts_at: e.target.value })} required className="field" /></label>
        <label className="block text-sm">Details<textarea value={ev.details} onChange={(e) => setEv({ ...ev, details: e.target.value })} rows={3} className="field" /></label>
        <button type="submit" className="btn btn-gold">Add event</button>
      </form>

      <div className="mt-6 space-y-3">
        {events.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#d8b259]/25 bg-black/50 px-5 py-4">
            <div>
              <div className="font-semibold text-[#f4de9c]">{r.title}</div>
              <div className="text-xs text-[#b9a778]">{new Date(r.starts_at).toLocaleString("en-GB", { timeZone: "Europe/London" })}{r.location ? " \u00b7 " + r.location : ""}</div>
            </div>
            <button type="button" onClick={() => removeEvent(r)} className="rounded-full border border-red-400/50 px-4 py-1.5 text-sm text-red-300 hover:bg-red-500/10">Delete</button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminSettingsPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
