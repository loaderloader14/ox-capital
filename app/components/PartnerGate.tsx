"use client";

import { useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/app/lib/supabase";
import { useSession } from "@/app/lib/useSession";
import { usePartnerAccess, type Partner } from "@/app/lib/usePartnerAccess";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <div className="card p-8 text-center md:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ox-vault.png" alt="Ox Vault, Business Builder Package" width={1000} height={1000} className="mx-auto h-auto w-[min(260px,65vw)]" />
        {children}
      </div>
    </main>
  );
}

function Request({ session, state, refresh }: { session: Session; state: string; refresh: () => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    const { error } = await supabase.from("vault_partners").insert({ user_id: session.user.id, email: session.user.email || null, business_name: name.trim() || null });
    setBusy(false);
    if (error) return setErr("Sorry, we could not send your request. Please try again.");
    refresh();
  }

  if (state === "pending") {
    return (
      <Shell>
        <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Request received</h1>
        <p className="mt-3 leading-7">Thank you. We will check your request and set up your partner access soon. Come back and refresh this page to see when you are in.</p>
      </Shell>
    );
  }
  if (state === "revoked") {
    return (
      <Shell>
        <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Access paused</h1>
        <p className="mt-3 leading-7">Your partner access is currently paused. Please get in touch if you think this is a mistake.</p>
        <Link href="/contact" className="btn btn-ghost mt-6">Contact us</Link>
      </Shell>
    );
  }
  return (
    <Shell>
      <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Ox Vault partner area</h1>
      <p className="mt-3 leading-7">This area is for businesses and groups on the Ox Vault Package. Tell us the name of your business or group and we will give you access.</p>
      <p className="mt-2 text-sm text-[#b9a778]">Not a partner yet? <Link href="/vault" className="text-[#f4de9c] underline-offset-4 hover:underline">See the Ox Vault Package</Link>.</p>
      <form onSubmit={ask} className="mt-6 text-left">
        <label className="block text-sm">Business or group name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} className="field" /></label>
        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
        <button type="submit" disabled={busy} className="btn btn-gold mt-5 w-full">{busy ? "Sending..." : "Request partner access"}</button>
      </form>
    </Shell>
  );
}

function Inner({ session, children }: { session: Session; children: (session: Session, partner: Partner | null) => React.ReactNode }) {
  const { state, partner, refresh } = usePartnerAccess(session.user.id);
  if (state === "loading") return <p className="px-6 py-24 text-center text-[#b9a778]">Loading...</p>;
  if (state !== "approved") return <Request session={session} state={state} refresh={refresh} />;
  return <>{children(session, partner)}</>;
}

// Separate Ox Vault login: shows its children only to approved Ox Vault partners and admins.
export default function PartnerGate({ children }: { children: (session: Session, partner: Partner | null) => React.ReactNode }) {
  const { session, loading } = useSession();
  if (loading) return <p className="px-6 py-24 text-center text-[#b9a778]">Loading...</p>;
  if (!session) {
    return (
      <Shell>
        <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Ox Vault partner login</h1>
        <p className="mt-3 leading-7">For businesses and groups on the Ox Vault Package. Log in to see your setup, your account manager and your business resources.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/login?next=/partner" className="btn btn-gold">Log in</Link>
          <Link href="/signup?next=/partner" className="btn btn-ghost">Create account</Link>
        </div>
        <p className="mt-5 text-sm text-[#b9a778]">Not a partner yet? <Link href="/vault" className="text-[#f4de9c] underline-offset-4 hover:underline">Learn about the Ox Vault Package</Link>.</p>
      </Shell>
    );
  }
  return <Inner session={session}>{children}</Inner>;
}
