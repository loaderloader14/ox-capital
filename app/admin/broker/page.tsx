"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useIsAdmin } from "@/app/lib/useSession";

type P = { user_id: string; business_name: string | null; email: string | null; status: string };
type Row = { month: string; new_clients: number; funded_clients: number; lots: number; commission: number };

const monthName = (m: string) => new Date(m + "T00:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const thisMonth = () => new Date().toISOString().slice(0, 7);

function Manager({ userId }: { userId: string }) {
  const isAdmin = useIsAdmin(userId);
  const [partners, setPartners] = useState<P[]>([]);
  const [sel, setSel] = useState("");
  const [link, setLink] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [f, setF] = useState({ month: thisMonth(), new_clients: "", funded_clients: "", lots: "", commission: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    supabase.from("vault_partners").select("user_id,business_name,email,status").order("business_name", { ascending: true }).then(({ data }) => {
      const rest = ((data as P[]) || []).filter((p) => p.user_id !== userId);
      const list: P[] = [{ user_id: userId, business_name: "Me (my own account)", email: null, status: "admin" }, ...rest];
      setPartners(list);
      setSel((cur) => cur || list[0].user_id);
    });
  }, [isAdmin, userId]);

  const loadPartner = useCallback(async (id: string) => {
    if (!id) return;
    const l = await supabase.from("partner_broker").select("link").eq("user_id", id).maybeSingle();
    setLink(((l.data as { link: string | null } | null)?.link) || "");
    const s = await supabase.from("partner_broker_stats").select("month,new_clients,funded_clients,lots,commission").eq("user_id", id).order("month", { ascending: false });
    setRows(((s.data as Row[]) || []).map((r) => ({ ...r, lots: Number(r.lots), commission: Number(r.commission) })));
  }, []);

  useEffect(() => {
    setMsg("");
    loadPartner(sel);
  }, [sel, loadPartner]);

  if (!isAdmin) return <p className="px-6 py-16 text-center text-[#b9a778]">This page is for admins.</p>;

  async function saveLink(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("partner_broker").upsert({ user_id: sel, link: link.trim() || null, updated_at: new Date().toISOString() });
    setMsg(error ? "Could not save the link: " + error.message : "Link saved.");
  }

  async function saveStats(e: React.FormEvent) {
    e.preventDefault();
    const n = (v: string) => (v.trim() === "" ? 0 : Number(v));
    const vals = [n(f.new_clients), n(f.funded_clients), n(f.lots), n(f.commission)];
    if (vals.some((v) => Number.isNaN(v))) return setMsg("Please type numbers only.");
    const { error } = await supabase.from("partner_broker_stats").upsert({
      user_id: sel,
      month: f.month + "-01",
      new_clients: Math.round(vals[0]),
      funded_clients: Math.round(vals[1]),
      lots: vals[2],
      commission: vals[3],
      updated_at: new Date().toISOString(),
    });
    if (error) return setMsg("Could not save: " + error.message);
    setMsg("Saved for " + monthName(f.month + "-01") + ".");
    setF({ ...f, new_clients: "", funded_clients: "", lots: "", commission: "" });
    loadPartner(sel);
  }

  async function del(m: string) {
    if (!window.confirm("Delete " + monthName(m) + " for this partner?")) return;
    await supabase.from("partner_broker_stats").delete().eq("user_id", sel).eq("month", m);
    loadPartner(sel);
  }

  function edit(r: Row) {
    setF({ month: r.month.slice(0, 7), new_clients: String(r.new_clients), funded_clients: String(r.funded_clients), lots: String(r.lots), commission: String(r.commission) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/admin" className="text-sm text-[#b9a778] hover:text-[#f4de9c]">&larr; Admin home</Link>
      <h1 className="font-display gold-text mt-3 text-4xl font-semibold">Admin: broker stats</h1>
      <p className="mt-2 text-[#b9a778]">Choose a partner, set their broker link, and type in their monthly numbers from the Moneta portal.</p>

      <label className="mt-6 block text-sm">Partner
        <select value={sel} onChange={(e) => setSel(e.target.value)} className="field mt-1">
                    {partners.map((p) => <option key={p.user_id} value={p.user_id}>{(p.business_name || p.email || p.user_id) + (p.status === "pending" ? " (pending)" : p.status === "revoked" ? " (revoked)" : "")}</option>)}
        </select>
      </label>

      {sel && (
        <>
          <form onSubmit={saveLink} className="card mt-6 p-5">
            <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Their broker link</h2>
            <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://..." className="field mt-3" />
            <p className="mt-2 text-xs text-[#b9a778]">Leave empty to show the shared link from Links and events.</p>
            <button type="submit" className="btn btn-gold mt-3">Save link</button>
          </form>

          <form onSubmit={saveStats} className="card mt-6 p-5">
            <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Add or change a month</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-5">
              <label className="block text-sm">Month<input type="month" value={f.month} onChange={(e) => setF({ ...f, month: e.target.value })} required className="field" /></label>
              <label className="block text-sm">New clients<input value={f.new_clients} onChange={(e) => setF({ ...f, new_clients: e.target.value })} inputMode="numeric" className="field" /></label>
              <label className="block text-sm">Funded clients<input value={f.funded_clients} onChange={(e) => setF({ ...f, funded_clients: e.target.value })} inputMode="numeric" className="field" /></label>
              <label className="block text-sm">Lots traded<input value={f.lots} onChange={(e) => setF({ ...f, lots: e.target.value })} inputMode="decimal" className="field" /></label>
              <label className="block text-sm">Commission<input value={f.commission} onChange={(e) => setF({ ...f, commission: e.target.value })} inputMode="decimal" className="field" /></label>
            </div>
            <p className="mt-2 text-xs text-[#b9a778]">Saving the same month again replaces its numbers.</p>
            <button type="submit" className="btn btn-gold mt-3">Save month</button>
          </form>

          {msg && <p className="mt-4 text-sm text-emerald-300">{msg}</p>}

          <div className="card mt-6 overflow-x-auto p-5">
            <h2 className="font-display text-xl font-semibold text-[#f4de9c]">Saved months</h2>
            {rows.length === 0 ? <p className="mt-3 text-sm text-[#b9a778]">Nothing saved for this partner yet.</p> : (
              <table className="mt-3 w-full min-w-[520px] text-left text-sm">
                <thead><tr className="text-xs uppercase tracking-[.14em] text-[#b9a778]"><th className="py-2 pr-3 font-medium">Month</th><th className="py-2 pr-3 text-right font-medium">New</th><th className="py-2 pr-3 text-right font-medium">Funded</th><th className="py-2 pr-3 text-right font-medium">Lots</th><th className="py-2 pr-3 text-right font-medium">Commission</th><th /></tr></thead>
                <tbody className="divide-y divide-[#d8b259]/15">
                  {rows.map((r) => (
                    <tr key={r.month}>
                      <td className="py-3 pr-3 text-[#f4de9c]">{monthName(r.month)}</td>
                      <td className="py-3 pr-3 text-right">{r.new_clients}</td>
                      <td className="py-3 pr-3 text-right">{r.funded_clients}</td>
                      <td className="py-3 pr-3 text-right">{r.lots}</td>
                      <td className="py-3 pr-3 text-right">{r.commission}</td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button type="button" onClick={() => edit(r)} className="mr-3 text-[#f4de9c] underline">Edit</button>
                        <button type="button" onClick={() => del(r.month)} className="text-red-300 underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </main>
  );
}

export default function AdminBrokerPage() {
  return <Gate>{(s) => <Manager userId={s.user.id} />}</Gate>;
}
