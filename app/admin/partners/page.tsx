"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type P = {
  user_id: string;
  email: string | null;
  business_name: string | null;
  status: string;
  manager_name: string | null;
  manager_telegram: string | null;
  website_status: string;
  website_url: string | null;
  bot_status: string;
  bot_url: string | null;
  signals_url: string | null;
  created_at: string;
};

const STEPS = [
  { key: "not_started", label: "Not started" },
  { key: "in_progress", label: "Being built" },
  { key: "live", label: "Live" },
];

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [rows, setRows] = useState<P[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [f, setF] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase.from("vault_partners").select("*").order("created_at", { ascending: false });
    const list = (data as P[]) || [];
    const rank: Record<string, number> = { pending: 0, approved: 1, revoked: 2 };
    list.sort((a, b) => (rank[a.status] ?? 3) - (rank[b.status] ?? 3));
    setRows(list);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  async function setStatus(r: P, status: string) {
    await supabase.from("vault_partners").update({ status, decided_at: new Date().toISOString() }).eq("user_id", r.user_id);
    load();
  }

  async function remove(r: P) {
    if (!window.confirm("Remove " + (r.business_name || r.email || "this partner") + "? They would need to request access again.")) return;
    await supabase.from("vault_partners").delete().eq("user_id", r.user_id);
    load();
  }

  function startEdit(r: P) {
    setEditId(r.user_id);
    setMsg("");
    setF({
      business_name: r.business_name || "",
      manager_name: r.manager_name || "",
      manager_telegram: r.manager_telegram || "",
      website_status: r.website_status,
      website_url: r.website_url || "",
      bot_status: r.bot_status,
      bot_url: r.bot_url || "",
      signals_url: r.signals_url || "",
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editId) return;
    const clean = (v: string) => (v.trim() ? v.trim() : null);
    const { error } = await supabase
      .from("vault_partners")
      .update({
        business_name: clean(f.business_name),
        manager_name: clean(f.manager_name),
        manager_telegram: clean(f.manager_telegram),
        website_status: f.website_status,
        website_url: clean(f.website_url),
        bot_status: f.bot_status,
        bot_url: clean(f.bot_url),
        signals_url: clean(f.signals_url),
      })
      .eq("user_id", editId);
    if (error) return setMsg("Could not save: " + error.message);
    setMsg("Saved.");
    setEditId(null);
    load();
  }

  const pending = rows.filter((r) => r.status === "pending").length;
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: Ox Vault partners</h1>
      <p className="mt-2 text-sm text-[#b9a778]">{pending} waiting for approval. Approve a business, then use Edit details to set up their account manager, website and bot.</p>
      {msg && <p className="mt-3 text-sm text-emerald-300">{msg}</p>}
      {rows.length === 0 && <p className="mt-6 text-[#b9a778]">No partner requests yet.</p>}
      <div className="mt-6 space-y-3">
        {rows.map((r) => (
          <div key={r.user_id} className="rounded-xl border border-[#d8b259]/25 bg-black/50 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[#f4de9c]">{r.business_name || "(no name)"}</div>
                <div className="text-xs text-[#b9a778]">{r.email || r.user_id} &middot; {new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Europe/London" })} &middot; {r.status}</div>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                {r.status !== "approved" && (
                  <button type="button" onClick={() => setStatus(r, "approved")} className="rounded-full border border-emerald-400/60 px-4 py-1.5 text-emerald-300 hover:bg-emerald-500/10">Approve</button>
                )}
                <button type="button" onClick={() => (editId === r.user_id ? setEditId(null) : startEdit(r))} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">{editId === r.user_id ? "Close" : "Edit details"}</button>
                {r.status !== "revoked" && (
                  <button type="button" onClick={() => setStatus(r, "revoked")} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">{r.status === "approved" ? "Pause access" : "Decline"}</button>
                )}
                <button type="button" onClick={() => remove(r)} className="rounded-full border border-red-400/50 px-4 py-1.5 text-red-300 hover:bg-red-500/10">Remove</button>
              </div>
            </div>

            {editId === r.user_id && (
              <form onSubmit={save} className="mt-5 grid gap-4 border-t border-[#d8b259]/20 pt-5 sm:grid-cols-2">
                <label className="block text-sm">Business or group name<input value={f.business_name} onChange={(e) => set("business_name", e.target.value)} className="field" /></label>
                <label className="block text-sm">Account manager name<input value={f.manager_name} onChange={(e) => set("manager_name", e.target.value)} className="field" /></label>
                <label className="block text-sm sm:col-span-2">Account manager Telegram link<input value={f.manager_telegram} onChange={(e) => set("manager_telegram", e.target.value)} placeholder="https://t.me/..." className="field" /></label>
                <label className="block text-sm">Website status
                  <select value={f.website_status} onChange={(e) => set("website_status", e.target.value)} className="field">{STEPS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
                </label>
                <label className="block text-sm">Website link<input value={f.website_url} onChange={(e) => set("website_url", e.target.value)} placeholder="https://" className="field" /></label>
                <label className="block text-sm">Bot status
                  <select value={f.bot_status} onChange={(e) => set("bot_status", e.target.value)} className="field">{STEPS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
                </label>
                <label className="block text-sm">Bot link<input value={f.bot_url} onChange={(e) => set("bot_url", e.target.value)} placeholder="https://t.me/..." className="field" /></label>
                <label className="block text-sm sm:col-span-2">Group signals link<input value={f.signals_url} onChange={(e) => set("signals_url", e.target.value)} placeholder="https://t.me/..." className="field" /></label>
                <div className="sm:col-span-2"><button type="submit" className="btn btn-gold">Save details</button></div>
              </form>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminPartnersPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
