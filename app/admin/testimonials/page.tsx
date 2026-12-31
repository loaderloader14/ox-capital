"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import Stars from "@/app/components/Stars";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type Row = { id: string; user_id: string | null; name: string; rating: number; body: string; approved: boolean; created_at: string };

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [rows, setRows] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState("5");
  const [body, setBody] = useState("");
  const [date, setDate] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [delId, setDelId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("testimonials").select("id,user_id,name,rating,body,approved,created_at").order("created_at", { ascending: false });
    setRows((data as Row[]) || []);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  function reset() {
    setEditId(null);
    setName("");
    setRating("5");
    setBody("");
    setDate("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!name.trim() || body.trim().length < 10) return setMsg("Please type a name and the review (at least 10 characters).");
    setBusy(true);
    setMsg("");
    const base = { name: name.trim(), rating: Number(rating) || 5, body: body.trim() };
    const when = date ? { created_at: new Date(date + "T12:00:00").toISOString() } : {};
    const { error } = editId
      ? await supabase.from("testimonials").update({ ...base, ...when }).eq("id", editId)
      : await supabase.from("testimonials").insert({ ...base, ...when, approved: true, user_id: null });
    setBusy(false);
    if (error) return setMsg("Could not save: " + error.message);
    setMsg(editId ? "Saved." : "Added. It is live on the Testimonials page.");
    reset();
    load();
  }

  function edit(r: Row) {
    setEditId(r.id);
    setName(r.name);
    setRating(String(r.rating));
    setBody(r.body);
    setDate(r.created_at.slice(0, 10));
    setMsg("Editing the review from " + r.name + ". Change what you need and press Save.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggle(r: Row) {
    await supabase.from("testimonials").update({ approved: !r.approved }).eq("id", r.id);
    load();
  }

  async function remove(r: Row) {
    if (delId !== r.id) {
      setDelId(r.id);
      return;
    }
    await supabase.from("testimonials").delete().eq("id", r.id);
    setDelId(null);
    load();
  }

  const waiting = rows.filter((r) => !r.approved);
  const live = rows.filter((r) => r.approved);
  const btn = "rounded-full border border-[#d8b259]/60 px-4 py-2 text-sm text-[#f4de9c] hover:bg-[#d8b259]/15";

  const Item = ({ r }: { r: Row }) => (
    <div className="rounded-xl border border-[#d8b259]/25 bg-black/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Stars n={r.rating} size={16} />
          <span className="font-semibold text-[#f4de9c]">{r.name}</span>
          <span className="text-xs text-[#b9a778]">{r.user_id ? "member" : "added by you"} &middot; {r.created_at.slice(0, 10)}</span>
        </div>
        <span className={"rounded-full px-3 py-1 text-xs " + (r.approved ? "bg-emerald-500/15 text-emerald-300" : "bg-[#d8b259]/20 text-[#f4de9c]")}>{r.approved ? "Live" : "Waiting"}</span>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{r.body}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => toggle(r)} className={btn}>{r.approved ? "Hide" : "Approve"}</button>
        <button type="button" onClick={() => edit(r)} className={btn}>Edit</button>
        <button type="button" onClick={() => remove(r)} className="rounded-full border border-red-400/50 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10">{delId === r.id ? "Tap again to delete" : "Delete"}</button>
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: testimonials</h1>
      <p className="mt-2 text-sm text-[#b9a778]">New reviews from members wait here until you press Approve. Reviews you add yourself go live straight away.</p>

      <form onSubmit={save} className="card mt-6 space-y-4 p-6">
        <h2 className="font-display text-xl font-semibold text-[#f4de9c]">{editId ? "Edit review" : "Add a review someone sent you"}</h2>
        <label className="block text-sm">Name to show (for example Sam T.)<input value={name} onChange={(e) => setName(e.target.value)} className="field" maxLength={60} /></label>
        <div className="flex flex-wrap gap-6">
          <label className="block text-sm">Stars
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="field !w-28">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="block text-sm">Date (optional)<input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field !w-48" /></label>
        </div>
        <label className="block text-sm">Review<textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} maxLength={800} className="field" /></label>
        {msg && <p className="text-sm text-emerald-300">{msg}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="btn btn-gold">{busy ? "Saving..." : editId ? "Save" : "Add review"}</button>
          {editId && <button type="button" onClick={reset} className="btn btn-ghost">Cancel</button>}
        </div>
      </form>

      <h2 className="font-display mt-10 text-2xl font-semibold text-[#f4de9c]">Waiting for you ({waiting.length})</h2>
      <div className="mt-4 space-y-3">
        {waiting.length === 0 && <p className="text-sm text-[#b9a778]">Nothing is waiting.</p>}
        {waiting.map((r) => <Item key={r.id} r={r} />)}
      </div>

      <h2 className="font-display mt-10 text-2xl font-semibold text-[#f4de9c]">Live on the website ({live.length})</h2>
      <div className="mt-4 space-y-3">
        {live.length === 0 && <p className="text-sm text-[#b9a778]">Nothing is live yet.</p>}
        {live.map((r) => <Item key={r.id} r={r} />)}
      </div>
    </main>
  );
}

export default function AdminTestimonialsPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
