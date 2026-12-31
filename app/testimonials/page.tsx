"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Stars from "@/app/components/Stars";
import { supabase } from "@/app/lib/supabase";
import { useSession } from "@/app/lib/useSession";

type Pub = { id: string; name: string; rating: number; body: string; created_at: string };
type Mine = { id: string; name: string; rating: number; body: string; approved: boolean; created_at: string };

function when(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  } catch {
    return "";
  }
}

function Form({ userId, onChanged }: { userId: string; onChanged: () => void }) {
  const [mine, setMine] = useState<Mine[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [delId, setDelId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("testimonials").select("id,name,rating,body,approved,created_at").eq("user_id", userId).order("created_at", { ascending: false });
    const rows = (data as Mine[]) || [];
    setMine(rows);
    // keep the same display name for the next review
    setName((n) => n || (rows[0] ? rows[0].name : ""));
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  function startEdit(m: Mine) {
    setEditId(m.id);
    setName(m.name);
    setRating(m.rating);
    setBody(m.body);
    setErr("");
    setMsg("Editing your review. Changing it sends it for checking again.");
  }

  function cancelEdit() {
    setEditId(null);
    setBody("");
    setRating(5);
    setMsg("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setErr("");
    setMsg("");
    const n = name.trim();
    const b = body.trim();
    if (n.length < 1) return setErr("Please type the name you would like shown, for example Sam T.");
    if (b.length < 10) return setErr("Please write at least a short sentence (10 characters or more).");
    setBusy(true);
    const payload = { name: n, rating, body: b, approved: false };
    const { error } = editId ? await supabase.from("testimonials").update(payload).eq("id", editId) : await supabase.from("testimonials").insert({ ...payload, user_id: userId });
    setBusy(false);
    if (error) return setErr(editId ? "Sorry, we could not save your changes. Please try again." : "Sorry, we could not save your review. You may already have 3 reviews waiting to be checked. Please try again once they have been approved.");
    setMsg("Thank you! Your review will appear on this page once our team has checked it.");
    setEditId(null);
    setBody("");
    setRating(5);
    load();
    onChanged();
  }

  async function remove(m: Mine) {
    if (delId !== m.id) {
      setDelId(m.id);
      return;
    }
    const { error } = await supabase.from("testimonials").delete().eq("id", m.id);
    setDelId(null);
    if (error) return setErr("Sorry, we could not delete it. Please try again.");
    if (editId === m.id) cancelEdit();
    setMsg("Your review has been deleted.");
    load();
    onChanged();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">{editId ? "Edit your review" : "Leave a review"}</h2>
        <div>
          <div className="text-sm">Your rating</div>
          <div className="mt-1 flex gap-1" role="radiogroup" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={rating === i}
                aria-label={i + (i === 1 ? " star" : " stars")}
                onClick={() => setRating(i)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d8b259]/30 hover:bg-[#d8b259]/10"
              >
                <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill={i <= rating ? "#f4de9c" : "none"} stroke="#d8b259" strokeWidth="1.5" strokeLinejoin="round">
                  <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8L12 2.8z" />
                </svg>
              </button>
            ))}
          </div>
        </div>
        <label className="block text-sm">
          Name to show (for example Sam T.)
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="field" autoComplete="off" />
          <span className="mt-1 block text-xs text-[#b9a778]">Your email address is never shown.</span>
        </label>
        <label className="block text-sm">
          Your review
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} maxLength={800} className="field" placeholder="What did you like about Ox Capital? What did you learn?" />
          <span className="mt-1 block text-xs text-[#b9a778]">{body.length}/800. Please do not share profit amounts or screenshots of trades.</span>
        </label>
        {err && <p className="text-sm text-red-400">{err}</p>}
        {msg && <p className="text-sm text-emerald-300">{msg}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="btn btn-gold !min-h-[44px]">{busy ? "Saving..." : editId ? "Save changes" : "Send my review"}</button>
          {editId && <button type="button" onClick={cancelEdit} className="btn btn-ghost !min-h-[44px]">Cancel</button>}
        </div>
        <p className="text-xs text-[#b9a778]">You can leave a new review any time, for example after a few months with us.</p>
      </form>

      {mine.length > 0 && (
        <div>
          <h3 className="font-display text-xl font-semibold text-[#f4de9c]">Your reviews</h3>
          <div className="mt-3 space-y-3">
            {mine.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#d8b259]/25 bg-black/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Stars n={m.rating} size={16} />
                  <span className={"rounded-full px-3 py-1 text-xs " + (m.approved ? "bg-emerald-500/15 text-emerald-300" : "bg-[#d8b259]/20 text-[#f4de9c]")}>{m.approved ? "Live on this page" : "Waiting to be checked"}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{m.body}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="button" onClick={() => startEdit(m)} className="btn btn-ghost !min-h-[44px] !px-5 text-sm">Edit</button>
                  <button type="button" onClick={() => remove(m)} className="btn btn-ghost !min-h-[44px] !px-5 text-sm">{delId === m.id ? "Tap again to delete" : "Delete"}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TestimonialsPage() {
  const { session, loading } = useSession();
  const [list, setList] = useState<Pub[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    supabase
      .from("testimonials_public")
      .select("id,name,rating,body,created_at")
      .order("created_at", { ascending: false })
      .then(({ data, error: e }) => {
        if (e) setError("Sorry, we could not load the reviews. Please try again.");
        else setList((data as Pub[]) || []);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-14">
      <div className="text-center">
        <div className="eyebrow">What our clients say</div>
        <h1 className="font-display gold-text mt-2 text-4xl font-semibold md:text-5xl">Client Testimonials</h1>
        <div className="rule mt-6" aria-hidden="true" />
        <p className="mx-auto mt-5 max-w-[56ch] text-base leading-7 text-[#ebdcb4]">Words from the members of Ox Capital. Anyone can read them. Members who are logged in can add their own.</p>
      </div>

      {error && <p className="mt-8 text-center text-red-400">{error}</p>}
      {!error && list === null && <p className="mt-8 text-center text-[#b9a778]">Loading...</p>}
      {list && list.length === 0 && <p className="mt-8 text-center text-[#b9a778]">No reviews yet. Be the first to leave one.</p>}

      {list && list.length > 0 && (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {list.map((t) => (
            <figure key={t.id} className="card flex flex-col p-6">
              <Stars n={t.rating} />
              <blockquote className="mt-4 whitespace-pre-wrap text-base leading-7 text-[#ebdcb4]">{t.body}</blockquote>
              <figcaption className="mt-auto pt-5 text-sm">
                <span className="font-semibold text-[#f4de9c]">{t.name}</span>
                <span className="text-[#b9a778]"> &middot; {when(t.created_at)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <section className="card mx-auto mt-12 max-w-2xl p-6 md:p-8" aria-label="Leave a review">
        {loading ? (
          <p className="text-[#b9a778]">Loading...</p>
        ) : session ? (
          <Form userId={session.user.id} onChanged={load} />
        ) : (
          <div className="text-center">
            <h2 className="font-display text-2xl font-semibold text-[#f4de9c]">Leave a review</h2>
            <p className="mt-2 text-sm leading-6 text-[#b9a778]">Only logged-in members can leave a review. It is free to join.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/login?next=%2Ftestimonials" className="btn btn-gold !min-h-[44px]">Log in</Link>
              <Link href="/signup" className="btn btn-ghost !min-h-[44px]">Join free</Link>
            </div>
          </div>
        )}
      </section>

      <p className="mx-auto mt-8 max-w-[70ch] text-center text-xs leading-5 text-[#b9a778]">
        Reviews are the personal opinions of members and are checked by our team before they appear. They are not a promise or a guide to future results. Trading carries a high level of risk and you can lose some or all of your money.
      </p>
    </main>
  );
}
