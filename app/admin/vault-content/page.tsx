"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type Row = { id: string; title: string; description: string | null; category: string; url: string | null; thumbnail_url: string | null; position: number; published: boolean };

const CATS = [
  { key: "download", label: "Download (guide, PDF, template)" },
  { key: "recording", label: "Recorded call" },
  { key: "tool", label: "Tool or resource" },
  { key: "tip", label: "Tip or trick (text)" },
  { key: "bonus", label: "Bonus content" },
];

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [rows, setRows] = useState<Row[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("download");
  const [url, setUrl] = useState("");
  const [thumb, setThumb] = useState("");
  const [position, setPosition] = useState("1");
  const [publish, setPublish] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from("vault_items").select("*").order("category", { ascending: true }).order("position", { ascending: true });
    setRows((data as Row[]) || []);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  function reset() {
    setEditId(null);
    setTitle("");
    setDescription("");
    setUrl("");
    setThumb("");
    setPosition(String(rows.length + 2));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !title.trim()) return;
    setBusy(true);
    setMsg("");
    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      category,
      url: url.trim() || null,
      thumbnail_url: thumb.trim() || null,
      position: Number(position) || 1,
      published: publish,
    };
    const { error } = editId ? await supabase.from("vault_items").update(payload).eq("id", editId) : await supabase.from("vault_items").insert(payload);
    setBusy(false);
    if (error) return setMsg("Could not save: " + error.message);
    reset();
    setMsg("Saved.");
    load();
  }

  function edit(r: Row) {
    setEditId(r.id);
    setTitle(r.title);
    setDescription(r.description || "");
    setCategory(r.category);
    setUrl(r.url || "");
    setThumb(r.thumbnail_url || "");
    setPosition(String(r.position));
    setPublish(r.published);
    setMsg("Editing \"" + r.title + "\". Change what you need and press Save.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggle(r: Row) {
    await supabase.from("vault_items").update({ published: !r.published }).eq("id", r.id);
    load();
  }

  async function remove(r: Row) {
    if (!window.confirm("Delete \"" + r.title + "\"? This cannot be undone.")) return;
    await supabase.from("vault_items").delete().eq("id", r.id);
    load();
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: Vault content</h1>
      <p className="mt-2 text-sm text-[#b9a778]">Lessons and guides are managed in Admin: lessons. This page is for downloads, recorded calls, tools, tips and tricks and bonus content.</p>

      <form onSubmit={save} className="card mt-6 space-y-4 p-6">
        <h2 className="font-display text-xl font-semibold text-[#f4de9c]">{editId ? "Edit item" : "Add an item"}</h2>
        <label className="block text-sm">Type
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="field">
            {CATS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </label>
        <label className="block text-sm">Title<input value={title} onChange={(e) => setTitle(e.target.value)} required className="field" /></label>
        {category === "tip" ? (
          <label className="block text-sm">The tip (write as much as you like)<textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} className="field" /></label>
        ) : (
          <label className="block text-sm">Short description<input value={description} onChange={(e) => setDescription(e.target.value)} className="field" /></label>
        )}
        <label className="block text-sm">{category === "tip" ? "Link (optional, leave empty for a text-only tip)" : "Link (to the PDF, video or tool)"}<input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className="field" /></label>
        <label className="block text-sm">Cover picture link (optional)<input value={thumb} onChange={(e) => setThumb(e.target.value)} className="field" /></label>
        <div className="flex flex-wrap items-end gap-6">
          <label className="block text-sm">Order number<input type="number" value={position} onChange={(e) => setPosition(e.target.value)} className="field !w-28" /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} /> Publish now</label>
        </div>
        {msg && <p className="text-sm text-emerald-300">{msg}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="btn btn-gold">{busy ? "Saving..." : "Save"}</button>
          {editId && <button type="button" onClick={reset} className="btn btn-ghost">Cancel edit</button>}
        </div>
      </form>

      <div className="mt-8 space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8b259]/25 bg-black/50 px-5 py-4">
            <div>
              <div className="font-semibold text-[#f4de9c]">{r.title}</div>
              <div className="text-xs text-[#b9a778]">{CATS.find((c) => c.key === r.category)?.label || r.category} &middot; {r.published ? "Published" : "Hidden"}</div>
            </div>
            <div className="flex gap-3 text-sm">
              <button type="button" onClick={() => edit(r)} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">Edit</button>
              <button type="button" onClick={() => toggle(r)} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">{r.published ? "Hide" : "Publish"}</button>
              <button type="button" onClick={() => remove(r)} className="rounded-full border border-red-400/50 px-4 py-1.5 text-red-300 hover:bg-red-500/10">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminVaultContentPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
