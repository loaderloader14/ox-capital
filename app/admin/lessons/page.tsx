"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type Row = { id: string; title: string; summary: string | null; position: number; published: boolean; category: string | null; content: string | null; video_url: string | null; thumbnail_url: string | null; file_url: string | null };

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [rows, setRows] = useState<Row[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [video, setVideo] = useState("");
  const [category, setCategory] = useState("");
  const [thumb, setThumb] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [position, setPosition] = useState("1");
  const [publish, setPublish] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("lessons").select("id,title,summary,position,published,category,content,video_url,thumbnail_url,file_url").order("position", { ascending: true });
    setRows((data as Row[]) || []);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !title.trim()) return;
    setBusy(true);
    setMsg("");
    const payload = {
      title: title.trim(),
      summary: summary.trim() || null,
      content: content || null,
      video_url: video.trim() || null,
      category: category.trim() || null,
      thumbnail_url: thumb.trim() || null,
      file_url: fileUrl.trim() || null,
      position: Number(position) || 1,
      published: publish,
    };
    const { error } = editId ? await supabase.from("lessons").update(payload).eq("id", editId) : await supabase.from("lessons").insert(payload);
    setBusy(false);
    if (error) return setMsg("Could not save: " + error.message);
    setTitle("");
    setSummary("");
    setContent("");
    setVideo("");
    setThumb("");
    setFileUrl("");
    setPosition(String(rows.length + 2));
    setEditId(null);
    setCategory("");
    setMsg("Lesson saved.");
    load();
  }

  function edit(r: Row) {
    setEditId(r.id);
    setTitle(r.title);
    setSummary(r.summary || "");
    setContent(r.content || "");
    setVideo(r.video_url || "");
    setCategory(r.category || "");
    setThumb(r.thumbnail_url || "");
    setFileUrl(r.file_url || "");
    setPosition(String(r.position));
    setPublish(r.published);
    setMsg("Editing \"" + r.title + "\". Change what you need and press Save lesson.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggle(r: Row) {
    await supabase.from("lessons").update({ published: !r.published }).eq("id", r.id);
    load();
  }

  async function remove(r: Row) {
    if (!window.confirm("Delete the lesson \"" + r.title + "\"? This cannot be undone.")) return;
    await supabase.from("lessons").delete().eq("id", r.id);
    load();
  }

  const input = "field";

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/dashboard" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Dashboard</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: lessons</h1>

      <form onSubmit={add} className="card mt-6 space-y-4 p-6">
        <h2 className="font-display text-xl font-semibold text-[#f4de9c]">{editId ? "Edit lesson" : "Add a lesson"}</h2>
        <label className="block text-sm">Title<input value={title} onChange={(e) => setTitle(e.target.value)} required className={input} /></label>
        <label className="block text-sm">Short summary (shown in the list)<input value={summary} onChange={(e) => setSummary(e.target.value)} className={input} /></label>
        <label className="block text-sm">Video link (YouTube or Vimeo, optional)<input value={video} onChange={(e) => setVideo(e.target.value)} className={input} /></label>
        <label className="block text-sm">Category (for example Basics, Strategy, Psychology)<input value={category} onChange={(e) => setCategory(e.target.value)} className={input} /></label>
        <label className="block text-sm">Cover picture link (optional, YouTube videos get one automatically)<input value={thumb} onChange={(e) => setThumb(e.target.value)} className={input} /></label>
        <label className="block text-sm">Link to the guide or PDF (optional, shows an Open the guide button)<input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className={input} /></label>
        <label className="block text-sm">Lesson text<textarea value={content} onChange={(e) => setContent(e.target.value)} rows={8} className={input} /></label>
        <div className="flex flex-wrap items-end gap-6">
          <label className="block text-sm">Order number<input type="number" value={position} onChange={(e) => setPosition(e.target.value)} className="field !w-28" /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} /> Publish now</label>
        </div>
        {msg && <p className="text-sm text-emerald-300">{msg}</p>}
        <button type="submit" disabled={busy} className="btn btn-gold">
          {busy ? "Saving..." : "Save lesson"}
        </button>
      </form>

      <div className="mt-8 space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8b259]/25 bg-black/50 px-5 py-4">
            <div>
              <div className="font-semibold text-[#f4de9c]">{r.position}. {r.title}</div>
              <div className="text-xs text-[#b9a778]">{r.published ? "Published" : "Hidden"}{r.category ? " \u00b7 " + r.category : ""}</div>
            </div>
            <div className="flex gap-3 text-sm">
              <button type="button" onClick={() => edit(r)} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">Edit</button>
              <button type="button" onClick={() => toggle(r)} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">
                {r.published ? "Hide" : "Publish"}
              </button>
              <button type="button" onClick={() => remove(r)} className="rounded-full border border-red-400/50 px-4 py-1.5 text-red-300 hover:bg-red-500/10">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminLessonsPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
