"use client";

import { useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import Gate from "@/app/components/Gate";
import { supabase } from "@/app/lib/supabase";
import { useVaultAccess } from "@/app/lib/useVaultAccess";

function Request({ session, state, refresh }: { session: Session; state: string; refresh: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function ask() {
    if (busy) return;
    setBusy(true);
    setErr("");
    const { error } = await supabase.from("vault_members").insert({ user_id: session.user.id, email: session.user.email || null, status: "pending" });
    setBusy(false);
    if (error) return setErr("Sorry, we could not send your request. Please try again.");
    refresh();
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <div className="card p-8 text-center md:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/members-vault.webp" alt="Ox Capital Members Vault" width={1000} height={973} className="mx-auto h-auto w-[min(300px,70vw)]" />
        {state === "pending" ? (
          <>
            <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Request received</h1>
            <p className="mt-3 leading-7">Thank you. We will check your request and approve your access soon. Come back and refresh this page to see when you are in.</p>
          </>
        ) : state === "revoked" ? (
          <>
            <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Access paused</h1>
            <p className="mt-3 leading-7">Your Members Vault access is currently paused. Please get in touch if you think this is a mistake.</p>
            <Link href="/contact" className="btn btn-ghost mt-6">Contact us</Link>
          </>
        ) : (
          <>
            <h1 className="font-display gold-text mt-4 text-3xl font-semibold">Members Vault</h1>
            <p className="mt-3 leading-7">The Vault holds our lessons, guides, recorded calls, tools and bonus content. Access is by approval. Send a request and we will let you in.</p>
            {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
            <button type="button" onClick={ask} disabled={busy} className="btn btn-gold mt-6">{busy ? "Sending..." : "Request access"}</button>
          </>
        )}
      </div>
    </main>
  );
}

// Shows its children only to approved Members Vault members and admins.
export default function VaultGate({ children }: { children: (session: Session) => React.ReactNode }) {
  return (
    <Gate>
      {(s) => <Inner session={s}>{children}</Inner>}
    </Gate>
  );
}

function Inner({ session, children }: { session: Session; children: (session: Session) => React.ReactNode }) {
  const { state, refresh } = useVaultAccess(session.user.id);
  if (state === "loading") return <p className="px-6 py-24 text-center text-[#b9a778]">Loading...</p>;
  if (state !== "approved") return <Request session={session} state={state} refresh={refresh} />;
  return <>{children(session)}</>;
}
