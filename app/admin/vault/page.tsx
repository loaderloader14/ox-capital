"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type App = {
  id: string;
  name: string;
  email: string;
  group_name: string | null;
  group_size: string | null;
  links: string | null;
  telegram: string | null;
  message: string | null;
  status: string;
  created_at: string;
};

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [rows, setRows] = useState<App[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from("vault_applications").select("*").order("created_at", { ascending: false });
    setRows((data as App[]) || []);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  async function setStatus(r: App, status: string) {
    await supabase.from("vault_applications").update({ status }).eq("id", r.id);
    load();
  }

  async function remove(r: App) {
    if (!window.confirm("Delete the application from " + r.name + "? This cannot be undone.")) return;
    await supabase.from("vault_applications").delete().eq("id", r.id);
    load();
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: Ox Vault applications</h1>
      {rows.length === 0 && <p className="mt-6 text-[#b9a778]">No applications yet.</p>}
      <div className="mt-6 space-y-4">
        {rows.map((r) => (
          <div key={r.id} className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-display text-xl font-semibold text-[#f4de9c]">{r.name}{r.group_name ? " \u2014 " + r.group_name : ""}</div>
                <div className="text-xs text-[#b9a778]">{new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Europe/London" })} &middot; {r.status}</div>
              </div>
              <div className="flex gap-2 text-sm">
                {["new", "contacted", "accepted", "declined"].map((s) => (
                  <button key={s} type="button" onClick={() => setStatus(r, s)} className={"rounded-full border px-3 py-1 " + (r.status === s ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/30 text-[#ebdcb4]")}>{s}</button>
                ))}
              </div>
            </div>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-[#b9a778]">Email</dt><dd><a className="underline" href={"mailto:" + r.email}>{r.email}</a></dd></div>
              <div><dt className="text-[#b9a778]">Telegram</dt><dd>{r.telegram || "-"}</dd></div>
              <div><dt className="text-[#b9a778]">Members</dt><dd>{r.group_size || "-"}</dd></div>
              <div><dt className="text-[#b9a778]">Links</dt><dd className="break-words">{r.links || "-"}</dd></div>
            </dl>
            {r.message && <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{r.message}</p>}
            <button type="button" onClick={() => remove(r)} className="mt-4 rounded-full border border-red-400/50 px-4 py-1.5 text-sm text-red-300 hover:bg-red-500/10">Delete</button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminVaultPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
