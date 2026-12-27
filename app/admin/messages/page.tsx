"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type Msg = { id: string; name: string; email: string; subject: string | null; message: string; status: string; created_at: string };

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [rows, setRows] = useState<Msg[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    setRows((data as Msg[]) || []);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  async function setStatus(r: Msg, status: string) {
    await supabase.from("contact_messages").update({ status }).eq("id", r.id);
    load();
  }

  async function remove(r: Msg) {
    if (!window.confirm("Delete the message from " + r.name + "? This cannot be undone.")) return;
    await supabase.from("contact_messages").delete().eq("id", r.id);
    load();
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: contact messages</h1>
      {rows.length === 0 && <p className="mt-6 text-[#b9a778]">No messages yet.</p>}
      <div className="mt-6 space-y-4">
        {rows.map((r) => (
          <div key={r.id} className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-display text-xl font-semibold text-[#f4de9c]">{r.subject || "(no subject)"}</div>
                <div className="text-xs text-[#b9a778]">{r.name} &middot; <a className="underline" href={"mailto:" + r.email}>{r.email}</a> &middot; {new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Europe/London" })} &middot; {r.status}</div>
              </div>
              <div className="flex gap-2 text-sm">
                {["new", "replied"].map((s) => (
                  <button key={s} type="button" onClick={() => setStatus(r, s)} className={"rounded-full border px-3 py-1 " + (r.status === s ? "border-[#f4de9c] bg-[#d8b259]/20 text-[#f4de9c]" : "border-[#d8b259]/30 text-[#ebdcb4]")}>{s}</button>
                ))}
              </div>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{r.message}</p>
            <button type="button" onClick={() => remove(r)} className="mt-4 rounded-full border border-red-400/50 px-4 py-1.5 text-sm text-red-300 hover:bg-red-500/10">Delete</button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminMessagesPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
