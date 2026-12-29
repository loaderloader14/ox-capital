"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";

export default function ResetPasswordPage() {
  const [ready, setReady] = useState<"wait" | "yes" | "no">("wait");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady("yes");
    });
    const t = setTimeout(async () => {
      const { data: s } = await supabase.auth.getSession();
      setReady((cur) => (cur === "yes" ? cur : s.session ? "yes" : "no"));
    }, 2500);
    return () => {
      data.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (password.length < 8) return setError("Your password must be at least 8 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) throw err;
      await supabase.auth.signOut();
      setDone(true);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <div className="mb-6 flex justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/emblem.png" alt="Ox Capital" width={132} height={110} className="h-28 w-auto drop-shadow-[0_0_24px_rgba(216,178,89,.3)]" />
      </div>
      <div className="card p-8">
        <h1 className="font-display gold-text text-center text-3xl font-semibold">Choose a new password</h1>
        {done ? (
          <>
            <p className="mt-6 text-center text-sm leading-6 text-emerald-300">Your password has been changed.</p>
            <Link href="/login" className="btn btn-gold mt-6 w-full">Log in</Link>
          </>
        ) : ready === "wait" ? (
          <p className="mt-6 text-center text-sm text-[#b9a778]">One moment...</p>
        ) : ready === "no" ? (
          <>
            <p className="mt-6 text-center text-sm leading-6 text-[#b9a778]">This link has expired or was already used. Please ask for a new one.</p>
            <Link href="/forgot-password" className="btn btn-gold mt-6 w-full">Send a new link</Link>
          </>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm">
              New password
              <input type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
            </label>
            <label className="block text-sm">
              Confirm new password
              <input type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field" />
            </label>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button type="submit" disabled={busy} className="btn btn-gold w-full">{busy ? "Please wait..." : "Save new password"}</button>
          </form>
        )}
      </div>
    </main>
  );
}
