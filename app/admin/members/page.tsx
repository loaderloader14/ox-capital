"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type M = { user_id: string; email: string | null; status: string; created_at: string };

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [rows, setRows] = useState<M[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from("vault_members").select("user_id,email,status,created_at").order("created_at", { ascending: false });
    const list = (data as M[]) || [];
    const rank: Record<string, number> = { pending: 0, approved: 1, revoked: 2 };
    list.sort((a, b) => (rank[a.status] ?? 3) - (rank[b.status] ?? 3));
    setRows(list);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  async function setStatus(r: M, status: string) {
    await supabase.from("vault_members").update({ status, decided_at: new Date().toISOString() }).eq("user_id", r.user_id);
    load();
  }

  async function remove(r: M) {
    if (!window.confirm("Remove " + (r.email || "this member") + " from the list? They would need to request access again.")) return;
    await supabase.from("vault_members").delete().eq("user_id", r.user_id);
    load();
  }

  const pending = rows.filter((r) => r.status === "pending").length;

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: Vault members</h1>
      <p className="mt-2 text-sm text-[#b9a778]">{pending} waiting for approval</p>
      {rows.length === 0 && <p className="mt-6 text-[#b9a778]">No requests yet.</p>}
      <div className="mt-6 space-y-3">
        {rows.map((r) => (
          <div key={r.user_id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8b259]/25 bg-black/50 px-5 py-4">
            <div>
              <div className="font-semibold text-[#f4de9c]">{r.email || r.user_id}</div>
              <div className="text-xs text-[#b9a778]">{new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Europe/London" })} &middot; {r.status}</div>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {r.status !== "approved" && (
                <button type="button" onClick={() => setStatus(r, "approved")} className="rounded-full border border-emerald-400/60 px-4 py-1.5 text-emerald-300 hover:bg-emerald-500/10">Approve</button>
              )}
              {r.status !== "revoked" && (
                <button type="button" onClick={() => setStatus(r, "revoked")} className="rounded-full border border-[#d8b259]/60 px-4 py-1.5 text-[#f4de9c] hover:bg-[#d8b259]/15">{r.status === "approved" ? "Pause access" : "Decline"}</button>
              )}
              <button type="button" onClick={() => remove(r)} className="rounded-full border border-red-400/50 px-4 py-1.5 text-red-300 hover:bg-red-500/10">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminMembersPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
